/**
 * Swypro Assistant: a free, client-side website assistant.
 * It answers common questions from the information published on this site
 * (no paid AI service), points people to the right page or form, and can take
 * a message that is delivered to the Swypro inbox. It never pretends to be a
 * person and never claims a message was sent unless delivery is confirmed.
 */
import { sendToSwypro, EMAIL_RE } from './send';

type Link = [label: string, href: string];
type Reply = { text: string; links?: Link[]; chips?: string[]; lead?: boolean };
type KB = {
  expertise: { slug: string; name: string; short: string; stack: string[]; roles: string[] }[];
  industries: { slug: string; name: string; short: string }[];
  email: string;
  phone: string;
  city: string;
};

const MAIN_CHIPS = ['Hire talent', 'Find a job', 'Services', 'Partner with us', 'Talk to a person'];

export function initAssistant() {
  const root = document.querySelector<HTMLElement>('[data-assistant]');
  if (!root) return;
  const kb: KB = JSON.parse(root.querySelector('[data-asst-kb]')!.textContent || '{}');
  const endpoint = root.dataset.endpoint!;
  const launch = root.querySelector<HTMLButtonElement>('[data-asst-open]')!;
  const panel = root.querySelector<HTMLElement>('[data-asst-panel]')!;
  const log = root.querySelector<HTMLElement>('[data-asst-log]')!;
  const chipsEl = root.querySelector<HTMLElement>('[data-asst-chips]')!;
  const form = root.querySelector<HTMLFormElement>('[data-asst-form]')!;
  const input = root.querySelector<HTMLInputElement>('[data-asst-text]')!;
  const sendBtn = root.querySelector<HTMLButtonElement>('[data-asst-send]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let started = false;
  let busy = false;
  const transcript: string[] = [];
  // Lead capture state
  let lead: null | { step: 'name' | 'email' | 'message'; name?: string; email?: string } = null;

  /* ---------- Rendering ---------- */
  const scroll = () => (log.scrollTop = log.scrollHeight);
  const addMsg = (who: 'bot' | 'me', text: string, extra = '') => {
    const p = document.createElement('p');
    p.className = `m m--${who}${extra ? ' ' + extra : ''}`;
    p.textContent = text;
    log.append(p);
    transcript.push(`${who === 'me' ? 'Visitor' : 'Assistant'}: ${text}`);
    scroll();
    return p;
  };
  const addLinks = (links: Link[]) => {
    const wrap = document.createElement('div');
    wrap.className = 'links';
    for (const [label, href] of links) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      wrap.append(a);
    }
    log.append(wrap);
    scroll();
  };
  const setChips = (chips: string[] = []) => {
    chipsEl.replaceChildren(
      ...chips.map((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = c;
        b.addEventListener('click', () => handle(c));
        return b;
      }),
    );
  };
  const typing = async (ms = 450) => {
    if (reduced) return;
    const t = document.createElement('div');
    t.className = 'typing';
    t.setAttribute('aria-hidden', 'true');
    t.innerHTML = '<i></i><i></i><i></i>';
    log.append(t);
    scroll();
    await new Promise((r) => setTimeout(r, ms));
    t.remove();
  };
  // With form delivery off there is nobody to pass a message to, so point to real contact details instead.
  const takesMessages = root.dataset.mode !== 'off';
  const say = async (r: Reply) => {
    if (r.lead && !takesMessages) {
      r = { text: `You can reach a person on our team directly. Email ${kb.email} or call ${kb.phone}.`, links: [['Contact details', '/contact/']], chips: ['Hire talent', 'Find a job', 'Services'] };
    }
    await typing();
    addMsg('bot', r.text);
    if (r.links?.length) addLinks(r.links);
    setChips(r.chips ?? MAIN_CHIPS);
    if (r.lead) startLead();
  };

  /* ---------- Knowledge ---------- */
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+#.\s-]/g, ' ');
  const has = (t: string, words: string[]) => words.some((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.+#]/g, '\\$&')}(s|es)?([^a-z0-9]|$)`).test(t));

  const STOP = new Set(['and', 'or', 'the', 'of', 'in', 'test', 'data', 'cloud', 'platform', 'services']);
  const techIndex: { term: string; slug: string }[] = [];
  for (const e of kb.expertise) {
    for (const s of e.stack) {
      for (const part of s.split(/\s*[\/&,]\s*|\s+\(|\)/)) {
        const term = norm(part).trim();
        if (term.length > 1 && !STOP.has(term)) techIndex.push({ term, slug: e.slug });
      }
    }
  }
  const extraTech: Record<string, string[]> = {
    'software-engineering': ['developer', 'developers', 'programmer', 'software engineer', 'full stack', 'fullstack', 'frontend', 'front end', 'backend', 'back end', 'mobile', 'ios', 'android', 'c#', 'vue', 'node'],
    'cloud-devops': ['cloud', 'devops', 'aws', 'azure', 'gcp', 'k8s', 'platform engineer', 'ci/cd', 'cicd'],
    'data-engineering': ['data engineer', 'data engineering', 'data scientist', 'analytics', 'etl', 'bi', 'power bi', 'machine learning', 'ml', 'ai engineer'],
    cybersecurity: ['security', 'cyber', 'cybersecurity', 'soc', 'iam', 'infosec', 'pen test', 'penetration'],
    'infrastructure-sre': ['sre', 'infrastructure', 'network', 'sysadmin', 'linux', 'dba', 'database administrator', 'reliability'],
    'quality-engineering': ['qa', 'quality', 'tester', 'testing', 'automation tester', 'sdet', 'selenium'],
    'enterprise-applications': ['salesforce', 'sap', 'servicenow', 'dynamics', 'workday', 'guidewire', 'oracle', 'erp', 'crm'],
    'technology-leadership': ['manager', 'director', 'architect', 'cto', 'cio', 'vp', 'scrum master', 'project manager', 'program manager', 'product owner', 'business analyst', 'ba'],
  };
  for (const [slug, terms] of Object.entries(extraTech)) terms.forEach((term) => techIndex.push({ term, slug }));

  const findExpertise = (t: string) => {
    const scores = new Map<string, number>();
    for (const { term, slug } of techIndex) if (has(t, [term])) scores.set(slug, (scores.get(slug) ?? 0) + term.length);
    const best = [...scores.entries()].sort((a, b) => b[1] - a[1])[0];
    return best ? kb.expertise.find((e) => e.slug === best[0]) : undefined;
  };
  const findIndustry = (t: string) => {
    const map: Record<string, string[]> = {
      'banking-financial-services': ['bank', 'banking', 'financial', 'finance', 'fintech', 'payments', 'credit union', 'capital markets'],
      insurance: ['insurance', 'insurer', 'p&c', 'claims', 'underwriting'],
      'government-public-sector': ['government', 'public sector', 'federal', 'provincial', 'municipal', 'ministry', 'crown'],
      technology: ['saas', 'startup', 'start-up', 'scale-up', 'software company', 'tech company'],
    };
    const hit = Object.entries(map).find(([, w]) => has(t, w));
    return hit ? kb.industries.find((i) => i.slug === hit[0]) : undefined;
  };

  const answer = (raw: string): Reply => {
    const t = norm(raw);
    const exp = findExpertise(t);
    const ind = findIndustry(t);
    const wantsHuman = has(t, ['talk to a person', 'human', 'person', 'agent', 'representative', 'speak', 'call me', 'call back', 'callback', 'contact me', 'leave a message', 'message']);
    const hiring = has(t, ['hire', 'hiring', 'recruit for', 'need a', 'need an', 'looking for a', 'looking for an', 'staff', 'staffing', 'talent', 'fill a role', 'vacancy', 'requirement', 'employer', 'consultant for']);
    const job = has(t, ['job', 'jobs', 'role for me', 'career', 'careers', 'resume', 'cv', 'apply', 'opening', 'openings', 'opportunity', 'opportunities', 'work for', 'looking for work', 'position', 'i am a candidate']);

    if (has(t, ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening']) && t.split(/\s+/).length <= 3)
      return { text: 'Hello! I can answer questions about Swypro, help you start a hiring request, or tell you how to send your résumé. What would you like to do?' };
    if (has(t, ['thanks', 'thank you', 'thx', 'cheers']))
      return { text: 'You are welcome! Is there anything else I can help with?' };
    if (wantsHuman && !exp)
      return { text: 'Of course. I will take a short message and pass it to the Swypro team, who will reply by email.', chips: [], lead: true };
    if (has(t, ['fee', 'cost', 'price', 'pricing', 'rate', 'charge', 'how much', 'markup', 'margin', 'pay', 'paid'])) {
      if (job) return { text: 'Swypro never charges candidates. Our services are paid for by the employers we recruit for.', links: [['Send your résumé', '/contact/?for=professionals#form']] };
      return { text: 'Fees depend on the engagement model and the role. We agree terms in writing before any search starts. Candidates never pay us. The quickest way to get a figure is to tell us about the role.', links: [['Start a hiring request', '/contact/?for=employers#form']], chips: ['Talk to a person', 'Services', 'Hire talent'] };
    }
    if (has(t, ['msp', 'vms', 'supplier', 'procurement', 'vendor', 'fieldglass', 'beeline', 'flextrack', 'capability statement', 'workforce program']))
      return { text: 'We work as a specialist IT supplier for MSP and VMS programs and with procurement teams. Our supplier capability statement summarizes our specializations, screening process and delivery model, and you can print it as a PDF.', links: [['Supplier capability', '/partnerships/supplier-capability/'], ['MSP & VMS approach', '/partnerships/msp-vms/'], ['Contact our supplier team', '/contact/?for=partners#form']] };
    if (has(t, ['partner', 'partnership', 'partnering', 'subcontract', 'prime', 'referral']))
      return { text: 'We partner with MSPs, prime contractors, consulting firms and staffing firms that need specialist IT supply. A partnership starts with a short conversation about fit.', links: [['Partner with Swypro', '/partnerships/partner/'], ['Start a partnership conversation', '/contact/?for=partners#form']] };
    if (exp && job)
      return { text: `Yes, we work with ${exp.name.toLowerCase()} professionals, including ${exp.roles.slice(0, 3).join(', ').replace(/^./, (c) => c.toLowerCase())}. Send us your résumé and we will contact you when a role fits your experience.`, links: [['Send your résumé', '/contact/?for=professionals#form'], [exp.name, `/expertise/${exp.slug}/`]] };
    if (exp)
      return { text: `Yes, we recruit for ${exp.name}: ${exp.short} Typical roles include ${exp.roles.slice(0, 3).join(', ').replace(/^./, (c) => c.toLowerCase())}.`, links: [[`Hire ${exp.name.toLowerCase()} talent`, `/contact/?for=employers&topic=${encodeURIComponent(exp.name)}#form`], [`About ${exp.name}`, `/expertise/${exp.slug}/`]] };
    if (job)
      return { text: 'Great. Send us your résumé as a PDF or Word file. We will contact you when a contract or permanent role matches your experience. We never share your profile without your permission, and candidates never pay us.', links: [['Send your résumé', '/contact/?for=professionals#form'], ['Careers at Swypro', '/careers/']] };
    if (ind)
      return { text: `${ind.name} is one of the sectors we focus on: ${ind.short.toLowerCase()}`, links: [[ind.name, `/industries/${ind.slug}/`], ['Start a hiring request', '/contact/?for=employers#form']] };
    if (hiring)
      return { text: 'We can help. Swypro recruits technology professionals on contract, permanent and contract-to-hire terms. Tell us about the role (skills, team, timeline) and we will reply personally.', links: [['Start a hiring request', '/contact/?for=employers#form'], ['Compare engagement models', '/solutions/']], chips: ['Talk to a person', 'Fees', 'How do you screen?', 'Services'] };
    if (has(t, ['service', 'services', 'offer', 'do you do', 'what do you', 'contract', 'permanent', 'contract-to-hire', 'contract to hire', 'c2h', 'engagement']))
      return { text: 'We offer three engagement models for technology roles:\n• Contract IT staffing: specialists for a defined period.\n• Permanent recruitment: long-term hires for core roles.\n• Contract-to-hire: start on contract, then convert.\nWe also work as a supplier inside MSP and VMS programs.', links: [['Contract IT Staffing', '/solutions/contract-it-staffing/'], ['Permanent', '/solutions/permanent-recruitment/'], ['Contract-to-Hire', '/solutions/contract-to-hire/']] };
    if (has(t, ['screen', 'screening', 'evaluate', 'evaluation', 'assess', 'assessment', 'process', 'how do you work', 'how does it work', 'vetting', 'interview']))
      return { text: 'Every search follows five stages: understand the requirement, identify specialized talent, technical evaluation, a curated shortlist, and talent delivery. Each candidate we submit has had a structured technical conversation with us, with written notes for you.', links: [['Our approach', '/approach/'], ['See the Talent Journey', '/#talent-journey']] };
    if (has(t, ['expertise', 'technologies', 'skills', 'disciplines', 'specialize', 'specialise', 'what roles', 'which roles']))
      return { text: `We recruit only for information technology, across eight disciplines: ${kb.expertise.map((e) => e.name).join(', ')}.`, links: [['All expertise', '/expertise/']] };
    if (has(t, ['industry', 'industries', 'sector', 'sectors', 'clients']))
      return { text: `We focus on ${kb.industries.map((i) => i.name).join(', ')}.`, links: kb.industries.map((i) => [i.name, `/industries/${i.slug}/`] as Link) };
    if (has(t, ['where', 'location', 'located', 'office', 'address', 'toronto', 'canada', 'remote', 'gta']))
      return { text: `Swypro is based in ${kb.city}, Ontario. We recruit for roles across Canada, including hybrid roles in the Greater Toronto Area and remote roles within Canada.` };
    if (has(t, ['email', 'phone', 'call', 'contact', 'reach', 'number', 'whatsapp']))
      return { text: `You can email us at ${kb.email}, call ${kb.phone}, or use our contact page.`, links: [['Contact page', '/contact/#form']], chips: ['Talk to a person', 'Hire talent', 'Find a job'] };
    if (has(t, ['privacy', 'data', 'personal information', 'delete my', 'gdpr', 'pipeda']))
      return { text: 'We use the information you send only to respond to you and, for candidates, to consider you for roles. You can ask us to access, correct or delete it at any time.', links: [['Privacy policy', '/legal/privacy/']] };
    if (has(t, ['who are you', 'about', 'company', 'swypro', 'founded']))
      return { text: 'Swypro is a Canadian recruitment firm that focuses only on information technology. We find, evaluate and deliver software, cloud, data and security professionals for enterprise teams.', links: [['About Swypro', '/about/']] };
    if (has(t, ['bot', 'ai', 'robot', 'are you real', 'are you human']))
      return { text: 'I am Swypro’s automated website assistant. I answer from the information on this website. For anything else, I can put you in touch with a person on the team.', chips: ['Talk to a person', 'Hire talent', 'Find a job'] };
    return { text: 'I am not sure I understood that. I can help with hiring, job opportunities, our services and partnerships, or put you in touch with a person on the team.', chips: ['Talk to a person', 'Hire talent', 'Find a job', 'Services'] };
  };

  /* ---------- Lead capture ---------- */
  const startLead = () => {
    lead = { step: 'name' };
    setTimeout(async () => {
      await typing(300);
      addMsg('bot', 'What is your name?');
      setChips(['Cancel']);
      input.placeholder = 'Your name';
      input.focus();
    }, 0);
  };
  const cancelLead = async () => {
    lead = null;
    input.placeholder = 'Ask about hiring, jobs, services…';
    input.type = 'text';
    await say({ text: 'No problem. What else can I help with?' });
  };
  const leadStep = async (text: string) => {
    if (!lead) return;
    if (lead.step === 'name') {
      if (text.trim().length < 2) return say({ text: 'Please enter your name (at least 2 characters).', chips: ['Cancel'] });
      lead.name = text.trim();
      lead.step = 'email';
      input.type = 'email';
      input.placeholder = 'name@company.com';
      return say({ text: `Thanks, ${lead.name.split(/\s+/)[0]}. What email address should we reply to?`, chips: ['Cancel'] });
    }
    if (lead.step === 'email') {
      if (!EMAIL_RE.test(text.trim())) return say({ text: 'That does not look like a valid email address. Please try again, for example name@company.com.', chips: ['Cancel'] });
      lead.email = text.trim();
      lead.step = 'message';
      input.type = 'text';
      input.placeholder = 'Your message';
      return say({ text: 'And how can we help? A sentence or two is enough. By sending it, you agree we may use these details to reply to you, as described in our privacy policy.', chips: ['Cancel'] });
    }
    if (lead.step === 'message') {
      if (text.trim().length < 5) return say({ text: 'Please add a little more detail so the team can help.', chips: ['Cancel'] });
      const { name, email } = lead;
      lead = null;
      input.placeholder = 'Ask about hiring, jobs, services…';
      setChips([]);
      const fd = new FormData();
      fd.set('name', name!);
      fd.set('email', email!);
      fd.set('message', text.trim());
      fd.set('kind', 'assistant');
      fd.set('enquiry_type', 'Website assistant');
      fd.set('consent', 'Yes');
      fd.set('page', location.pathname);
      fd.set('conversation', transcript.slice(-12).join('\n'));
      fd.set('_subject', `Swypro website assistant: message from ${name}`);
      fd.set('_template', 'table');
      fd.set('_captcha', 'false');
      busy = true;
      sendBtn.disabled = true;
      const t = document.createElement('div');
      t.className = 'typing';
      t.innerHTML = '<i></i><i></i><i></i>';
      log.append(t);
      scroll();
      try {
        const result = await sendToSwypro(root.dataset.endpoint ?? endpoint, fd);
        t.remove();
        if (result.test) addMsg('bot', `Test mode: your message passed every check, but nothing was sent. On the live site it would reach the Swypro team, who would reply to ${email}. To reach us now, email ${kb.email}.`, 'm--test');
        else addMsg('bot', `Thank you, ${name!.split(/\s+/)[0]}. Your message has reached the Swypro team. We will reply to ${email}.`, 'm--ok');
        setChips(['Hire talent', 'Find a job', 'Services']);
      } catch (err) {
        t.remove();
        addMsg('bot', `${(err as Error).message} You can also use our contact form or email ${kb.email}.`, 'm--err');
        addLinks([['Contact form', '/contact/#form']]);
        setChips(['Talk to a person', 'Hire talent', 'Find a job']);
      } finally {
        busy = false;
        sendBtn.disabled = false;
      }
    }
  };

  /* ---------- Input handling ---------- */
  const CHIP_TEXT: Record<string, string> = {
    'Hire talent': 'I want to hire technology talent',
    'Find a job': 'I am looking for a job',
    'Partner with us': 'partnership',
    Fees: 'What are your fees?',
    'How do you screen?': 'How do you screen candidates?',
  };
  async function handle(text: string) {
    const clean = text.trim().slice(0, 500);
    if (!clean || busy) return;
    if (lead && clean === 'Cancel') {
      addMsg('me', 'Cancel');
      return cancelLead();
    }
    addMsg('me', lead?.step === 'email' ? clean : clean);
    if (lead) return leadStep(clean);
    if (clean === 'Talk to a person') return say({ text: 'Of course. I will take a short message and pass it to the Swypro team, who will reply by email.', chips: [], lead: true });
    await say(answer(CHIP_TEXT[clean] ?? clean));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    handle(v);
  });

  /* ---------- Open / close ---------- */
  const open = async () => {
    panel.hidden = false;
    launch.setAttribute('aria-expanded', 'true');
    launch.setAttribute('aria-label', 'Close Swypro Assistant');
    input.focus();
    if (!started) {
      started = true;
      await say({ text: 'Hi, I am the Swypro Assistant. I can answer questions about hiring technology talent, job opportunities and our services, or put you in touch with a person. How can I help?' });
    }
  };
  const close = (returnFocus = true) => {
    panel.hidden = true;
    launch.setAttribute('aria-expanded', 'false');
    launch.setAttribute('aria-label', 'Ask Swypro');
    if (returnFocus) launch.focus();
  };
  launch.addEventListener('click', () => (panel.hidden ? open() : close()));

  // Hide the button while the visitor reads down the page or reaches the footer; bring it back on scroll up.
  const footer = document.querySelector('footer.site-footer');
  let lastY = scrollY;
  let atFooter = false;
  let down = false;
  const tuck = () => root.classList.toggle('is-tucked', panel.hidden && (down || atFooter));
  if (footer) new IntersectionObserver(([e]) => { atFooter = e.isIntersecting; tuck(); }).observe(footer);
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - lastY) < 6) return;
    down = scrollY > lastY && scrollY > 200;
    lastY = scrollY;
    tuck();
  }, { passive: true });
  root.querySelector('[data-asst-close]')!.addEventListener('click', () => close());
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.stopPropagation();
      close();
    }
  });
}

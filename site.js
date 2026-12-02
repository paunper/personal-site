"use strict";
history.scrollRestoration = "manual";
const profile = window.profile;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined && content !== null) node.textContent = content;
  return node;
}
$$("[data-name]").forEach(node => { node.textContent = profile.name; });
$$("[data-role]").forEach(node => { node.textContent = profile.role; });
$$("[data-personal-meta]").forEach(node => {
  node.textContent = [profile.gender, profile.age && profile.age + "岁"].filter(Boolean).join(" · ");
});
$("#intro").textContent = profile.intro;
$("#bio").textContent = profile.bio;
profile.skills.forEach(skill => $("#skills").append(el("span", "", skill)));
profile.metrics.forEach(item => {
  const metric = el("div", "metric");
  metric.append(el("p", "metric-value", item.value), el("p", "metric-label", item.label), el("p", "metric-note", item.note));
  $("#home-metrics").append(metric);
});

const projectDialog = $("#project-dialog");
function openProject(project) {
  $("#project-category").textContent = (project.kind || "实习实践") + " / " + project.category;
  $("#project-context").textContent = project.context;
  $("#project-title").textContent = project.title;
  $("#project-subtitle").textContent = project.subtitle;
  $("#project-tags").replaceChildren(...project.tags.map(tag => el("span", "", tag)));
  $("#project-detail").replaceChildren(...project.sections.map(item => {
    const section = el("section");
    section.append(el("h3", "", item.title), el("p", "", item.text));
    return section;
  }));
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
}
function projectCard(project) {
  const card = el("button", "project-card");
  card.type = "button";
  card.setAttribute("aria-label", "查看实践详情：" + project.subtitle);
  card.dataset.category = project.category;
  const art = el("span", "card-art art-" + project.id);
  art.setAttribute("aria-hidden", "true");
  art.append(el("span", "card-number", project.metric), el("span", "card-art-label", project.metricLabel));
  const copy = el("span", "card-copy");
  const footer = el("span", "card-footer");
  footer.append(el("span", "", (project.company || "华运国际物流") + " · " + (project.kind || "实习实践")), el("strong", "", "展开详情"));
  copy.append(el("span", "card-category", project.category), el("span", "card-title", project.title), el("span", "card-subtitle", project.subtitle), el("span", "card-summary", project.summary), footer);
  card.append(art, copy);
  card.addEventListener("click", () => openProject(project));
  return card;
}
profile.projects.forEach(project => {
  $("#project-grid").append(projectCard(project));
});
profile.projects.slice(0, 3).forEach(project => $("#home-projects").append(projectCard(project)));
$("#practice-count").textContent = profile.experience.length + " 段经历 · " + profile.projects.length + " 项实践";
function filterProjects(category) {
  let count = 0;
  $$("#project-grid .project-card").forEach(card => {
    const visible = category === "全部" || card.dataset.category === category;
    card.hidden = !visible;
    if (visible) count++;
  });
  $$("[data-filter]").forEach(button => {
    const selected = button.dataset.filter === category;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  $("#filter-result").textContent = "显示 " + count + " 项实践" + (category === "全部" ? "" : " · " + category);
}
$$("[data-filter]").forEach(button => button.addEventListener("click", () => filterProjects(button.dataset.filter)));
filterProjects("全部");

let products = [];
let portfolioUnlocked = false;
let unlockAttempt = 0;
const portfolioLockPanel = $("#portfolio-lock");
const portfolioContainer = $("#product-portfolio");
const portfolioPassword = $("#portfolio-password");
const portfolioStatus = $("#portfolio-status");
const portfolioUnlockButton = $("#unlock-portfolio");
const portfolioLockButton = $("#lock-portfolio");
function productPhoto(product) {
  const frame = el("div", "product-photo");
  const image = el("img");
  const size = product.imageSize || {width:941, height:460};
  const crop = product.imageCrop || {x:47, y:75, width:321, height:372};
  frame.style.aspectRatio = crop.width + " / " + crop.height;
  image.style.width = size.width / crop.width * 100 + "%";
  image.style.left = -crop.x / crop.width * 100 + "%";
  image.style.top = -crop.y / crop.height * 100 + "%";
  image.src = product.image;
  image.alt = product.title + "的产品图片";
  image.width = size.width;
  image.height = size.height;
  image.decoding = "async";
  frame.append(image);
  return frame;
}
function amazonLink(product) {
  const link = el("a", "button primary", "查看亚马逊商品");
  link.href = product.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", "查看亚马逊商品：" + product.title + "（新标签页）");
  return link;
}
function renderProducts(unlockedProducts) {
products = unlockedProducts;
portfolioContainer.replaceChildren();
const choices = el("div", "portfolio-switcher");
choices.setAttribute("role", "group");
choices.setAttribute("aria-label", "选择要查看的产品");
if (products.length > 1) portfolioContainer.append(choices);
products.forEach((product, index) => {
  const article = el("article", "product-case");
  article.id = "product-" + product.asin.toLowerCase();
  article.hidden = index !== 0;
  const choice = el("button", "product-choice");
  choice.type = "button";
  choice.setAttribute("aria-pressed", String(index === 0));
  choice.setAttribute("aria-controls", article.id);
  choice.append(el("strong", "", product.shortTitle || product.title), el("span", "", product.market));
  choice.addEventListener("click", () => {
    portfolioContainer.querySelectorAll(".product-case").forEach((item, itemIndex) => { item.hidden = itemIndex !== index; });
    choices.querySelectorAll("button").forEach((button, buttonIndex) => button.setAttribute("aria-pressed", String(buttonIndex === index)));
  });
  choices.append(choice);
  const hero = el("div", "panel product-hero");
  const visual = el("div", "product-visual");
  visual.append(el("span", "product-image-label", "PRODUCT PORTFOLIO"), productPhoto(product), el("p", "product-image-caption", "商品展示图 · 来自本人提供的截图"));
  const intro = el("div", "product-intro");
  const tags = el("div", "tag-list product-tags");
  [product.role, product.market, product.category || "礼品套装"].forEach(tag => tags.append(el("span", "", tag)));
  const facts = el("dl", "product-facts");
  [["商品 ASIN", product.asin]].forEach(([label, value]) => {
    const row = el("div");
    row.append(el("dt", "", label), el("dd", "", value));
    facts.append(row);
  });
  intro.append(tags, el("h2", "", product.title), el("p", "product-headline", product.headline), el("p", "product-description", product.description), facts, amazonLink(product));
  hero.append(visual, intro);

  const responsibility = el("section", "panel product-responsibility");
  const responsibilityTitle = el("h2", "", "从选品到上架，我负责的工作。");
  responsibilityTitle.id = "responsibility-" + product.asin.toLowerCase();
  responsibility.setAttribute("aria-labelledby", responsibilityTitle.id);
  const process = el("ol", "product-process");
  product.process.forEach(step => {
    const item = el("li");
    item.append(el("h3", "", step.title), el("p", "", step.text));
    process.append(item);
  });
  responsibility.append(el("p", "eyebrow", "MY CONTRIBUTION"), responsibilityTitle, el("p", "section-description", product.contribution), process);

  const performance = el("section", "panel product-performance");
  const performanceTitle = el("h2", "", "商品页面记录");
  performanceTitle.id = "performance-" + product.asin.toLowerCase();
  performance.setAttribute("aria-labelledby", performanceTitle.id);
  const snapshot = el("div", "product-snapshot");
  product.snapshot.forEach(stat => {
    const item = el("div");
    item.append(el("p", "product-stat", stat.value), el("p", "product-stat-label", stat.label));
    snapshot.append(item);
  });
  const evidence = el("details", "product-evidence");
  const original = el("img");
  original.src = product.image;
  original.alt = product.title + "的原始商品与数据截图";
  original.width = product.imageSize?.width || 941;
  original.height = product.imageSize?.height || 460;
  original.loading = "lazy";
  evidence.append(el("summary", "", "查看原始商品截图"), original);
  performance.append(el("p", "eyebrow", "LISTING SNAPSHOT"), performanceTitle, snapshot, el("p", "product-snapshot-note", product.snapshotNote), evidence);
  article.append(hero, responsibility, performance);
  portfolioContainer.append(article);
});
}
function lockPortfolio() {
  unlockAttempt++;
  products = [];
  portfolioUnlocked = false;
  portfolioContainer.replaceChildren();
  portfolioContainer.hidden = true;
  portfolioLockPanel.hidden = false;
  portfolioLockButton.hidden = true;
  portfolioPassword.value = "";
  portfolioPassword.disabled = false;
  portfolioUnlockButton.disabled = false;
  portfolioUnlockButton.textContent = "解锁作品集";
  portfolioStatus.textContent = "";
  $("#portfolio-unlock-form").removeAttribute("aria-busy");
}
function decodePortfolioBase64(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}
$("#portfolio-unlock-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!portfolioPassword.value || portfolioUnlockButton.disabled) return;
  if (!window.crypto?.subtle) {
    portfolioStatus.textContent = "当前浏览器无法解锁，请使用新版浏览器通过 HTTPS 打开网站。";
    return;
  }
  const attempt = ++unlockAttempt;
  let password = portfolioPassword.value;
  portfolioPassword.value = "";
  portfolioPassword.disabled = true;
  portfolioUnlockButton.disabled = true;
  portfolioUnlockButton.textContent = "正在解锁…";
  portfolioStatus.textContent = "";
  event.currentTarget.setAttribute("aria-busy", "true");
  let stage = "load";
  try {
    const response = await fetch("portfolio.enc.json?v=20261202-cases2", {cache:"no-store"});
    if (!response.ok) throw new Error("Portfolio unavailable");
    const envelope = await response.json();
    if (envelope.version !== 1 || envelope.algorithm !== "AES-GCM" || envelope.kdf?.name !== "PBKDF2" || envelope.kdf.hash !== "SHA-256" || envelope.kdf.iterations !== 600000) throw new Error("Unsupported portfolio format");
    stage = "decrypt";
    const encoder = new TextEncoder();
    const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    password = "";
    const key = await crypto.subtle.deriveKey({name:"PBKDF2", hash:"SHA-256", iterations:envelope.kdf.iterations, salt:decodePortfolioBase64(envelope.kdf.salt)}, material, {name:"AES-GCM", length:256}, false, ["decrypt"]);
    const plaintext = await crypto.subtle.decrypt({name:"AES-GCM", iv:decodePortfolioBase64(envelope.iv), additionalData:encoder.encode("HT.AI private portfolio v1"), tagLength:128}, key, decodePortfolioBase64(envelope.data));
    const payload = JSON.parse(new TextDecoder().decode(plaintext));
    if (!Array.isArray(payload.products) || !payload.products.length) throw new Error("Invalid portfolio content");
    if (attempt !== unlockAttempt || location.hash !== "#products") return;
    renderProducts(payload.products);
    portfolioUnlocked = true;
    portfolioLockPanel.hidden = true;
    portfolioContainer.hidden = false;
    portfolioLockButton.hidden = false;
    $("#products-title").focus({preventScroll:true});
  } catch {
    if (attempt === unlockAttempt) {
      portfolioStatus.textContent = stage === "decrypt" ? "密码不正确，请重试。" : "作品暂时无法加载，请稍后重试。";
    }
  } finally {
    password = "";
    if (attempt === unlockAttempt) {
      portfolioPassword.disabled = false;
      portfolioUnlockButton.disabled = false;
      portfolioUnlockButton.textContent = "解锁作品集";
      $("#portfolio-unlock-form").removeAttribute("aria-busy");
      if (!portfolioUnlocked) portfolioPassword.focus({preventScroll:true});
    }
  }
});
portfolioLockButton.addEventListener("click", () => { lockPortfolio(); portfolioPassword.focus({preventScroll:true}); });
window.addEventListener("pagehide", lockPortfolio);
window.addEventListener("pageshow", event => { if (event.persisted) lockPortfolio(); });
$("[data-close]").addEventListener("click", () => projectDialog.close());
$("#project-experience-link").addEventListener("click", () => projectDialog.close());
projectDialog.addEventListener("click", event => {
  const rect = projectDialog.getBoundingClientRect();
  if (event.target === projectDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) projectDialog.close();
});

profile.experience.forEach(item => {
  const article = el("article", "experience-item");
  article.append(el("p", "experience-period", item.period), el("h3", "", item.company), el("p", "experience-role", item.role));
  if (item.companySize) article.append(el("p", "experience-company-size", "公司规模：" + item.companySize));
  if (item.domain) article.append(el("p", "experience-domain", item.domain));
  const list = el("ul", "experience-highlights");
  item.highlights.forEach(highlight => {
    const row = el("li");
    row.append(el("h4", "", highlight.title), el("p", "", highlight.text));
    list.append(row);
  });
  article.append(list);
  $("#experience").append(article);
});

async function copyContact(value, label) {
  try {
    await navigator.clipboard.writeText(value);
    $("#copy-status").textContent = label + "已复制";
  } catch {
    $("#copy-status").textContent = "暂时无法自动复制，请直接选中" + label + "复制。";
  }
}
[
  {label:"电话", value:profile.phone, href:"tel:" + profile.phone},
  {label:"邮箱", value:profile.email, href:"mailto:" + profile.email}
].filter(item => item.value).forEach(item => {
  const row = el("div", "contact-row");
  const link = el("a");
  link.href = item.href;
  link.append(el("span", "", item.label), document.createTextNode(item.value));
  const copy = el("button", "copy-button", "复制");
  copy.type = "button";
  copy.setAttribute("aria-label", "复制" + item.label);
  copy.addEventListener("click", () => copyContact(item.value, item.label));
  row.append(link, copy);
  $("#profile-links").append(row);
});
function resumeText() {
  const lines = [profile.name + " · " + profile.role, [profile.gender, profile.age + "岁", profile.phone, profile.email].join(" · "), "", "个人介绍", profile.bio, "", "工作与实习经历"];
  profile.experience.forEach(item => {
    lines.push(experienceHeading(item));
    item.highlights.forEach(part => lines.push("• " + part.title + "：" + part.text));
    lines.push("");
  });
  lines.push("工具与方法", profile.skills.join(" · "));
  return lines.join("\n");
}
$("#download-resume").addEventListener("click", () => {
  const blob = new Blob(["\uFEFF" + resumeText()], {type:"text/plain;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const anchor = el("a");
  anchor.href = url;
  anchor.download = profile.name + "-简历摘要.txt";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const chatLog = $("#chat-log");
const questionInput = $("#question");
function addMessage(role, text, sources = []) {
  const message = el("article", "message " + role);
  message.append(el("p", "message-label", role === "user" ? "你" : "HT · 资料问答"), el("p", "message-text", text));
  if (sources.length) {
    const links = el("div", "message-sources");
    [...new Set(sources)].forEach(source => {
      const link = el("a", "", "资料来源：" + ({about:"简历摘要",projects:"经历与实践",products:"产品作品集"}[source] || "公开资料"));
      link.href = "#" + source;
      links.append(link);
    });
    message.append(links);
  }
  chatLog.append(message);
}
function resetChat() {
  const welcome = el("div", "chat-welcome");
  welcome.append(el("span", "welcome-symbol", "✳"), el("h2", "", "你好，我是" + profile.name + "。"), el("p", "", "你可以问我独立开发的产品、目前的工作、过去的实习，或会使用哪些工具。"));
  chatLog.replaceChildren(welcome);
}
function experienceHeading(item) {
  return [item.period, item.company, item.companySize && "公司规模：" + item.companySize, item.role, item.domain].filter(Boolean).join(" · ");
}
function experienceAnswer(experiences = profile.experience) {
  return experiences.map(item => [experienceHeading(item), ...item.highlights.map(part => part.title + "：" + part.text)].join("\n\n")).join("\n\n");
}
function answerFor(question) {
  const answers = [];
  const sources = [];
  const text = question.toLowerCase();
  const include = (answer, source) => { answers.push(answer); sources.push(source); };
  if (/联系|联络|电话|手机|邮箱|邮件|号码|合作|contact|email|phone/.test(text)) {
    include("欢迎通过以下方式联系我：\n电话：" + profile.phone + "\n邮箱：" + profile.email, "about");
  }
  if (/年龄|几岁|性别|\bage\b|\bgender\b/.test(text) || (/多大/.test(text) && !/公司|规模|团队/.test(text))) {
    include([profile.name, profile.gender, profile.age + "岁"].join("，") + "。", "about");
  }
  const categories = [];
  if (/礼品|欧洲站|旺季|空运|codex|200\s*件|10\s*款/.test(text)) categories.push("gifts");
  else if (/选品|开品|开发|新品/.test(text)) categories.push("gifts", "development");
  else if (/立项|核算|利润率|回本|采购|打样|包装|样品|差异化|60|agent|品类趋势|差评|痛点|竞品分析/.test(text)) categories.push("development");
  if (/listing|a\+|本地化|文案|sku|产品信息/.test(text)) categories.push("listing");
  if (/竞品|关键词|卖家精灵|asin|bsr/.test(text)) categories.push("research");
  if (/库存|fba|海外仓|erp|订单|发货|履约/.test(text)) categories.push("inventory");
  const companyMatches = profile.experience.filter(item =>
    (text.includes("畅享") && item.company.includes("畅享")) ||
    (text.includes("欧品会") && item.company.includes("欧品会")) ||
    (text.includes("华运") && item.company.includes("华运"))
  );
  if (/作品集|产品展示|产品图片|商品链接|产品链接|独立开发.*(?:产品|什么)|(?:什么|哪些|展示|看看).*独立开发/.test(text)) {
    include("产品作品集需要访问密码才能查看。请前往“产品作品集”栏目输入密码，解锁产品图片、开发过程与商品记录。", "products");
  } else if (companyMatches.length) {
    include(experienceAnswer(companyMatches), "about");
  } else if (/工具|软件|会用|会使用|sorftime|领星|赛狐|\btools?\b|\bsoftware\b/.test(text)) {
    include("我会使用的工具包括：\n" + profile.tools.join("、") + "。", "about");
  } else if (/(?:现在|目前|当前|最近|最新|在职).*(?:工作|公司|岗位|职位|经历|做什么)|(?:工作|公司|岗位|职位).*(?:现在|目前|当前|最新)/.test(text)) {
    include(experienceAnswer(profile.experience.filter(item => item.period.includes("至今"))), "about");
  } else if (categories.length) {
    categories.forEach(id => {
      const project = profile.projects.find(item => item.id === id);
      include(project.subtitle + "\n" + project.context + "\n\n" + project.sections.map(item => item.title + "：" + item.text).join("\n\n"), "projects");
    });
  } else if (/实习/.test(text) && !/工作|全部|所有|整体/.test(text)) {
    include(experienceAnswer(profile.experience.filter(item => item.type !== "工作")), "about");
  } else if (/实习|经历|简历|履历|工作过|公司|experience|resume/.test(text)) {
    include(experienceAnswer(), "about");
  } else if (/实践|项目|作品|案例|做过|portfolio|project/.test(text)) {
    include("以下实践整理自我在畅享电子商务的工作，以及欧品会科技与华运国际物流的实习：\n\n" + profile.projects.map(item => item.subtitle + "\n" + item.context + "\n" + item.summary).join("\n\n") + "\n\n可以在“经历与实践”页面展开每项工作的详情。", "projects");
  } else if (/技能|工具|擅长|能力|skill|tools/.test(text)) {
    include("我会使用或实践过的工具与方法包括：\n" + profile.skills.join("、") + "。\n\n已有工作与实习覆盖欧洲站礼品开发、Codex 辅助选品、竞品分析、新品立项与核算、跨部门协同，以及内容优化、发货和库存管理。", "about");
  } else if (!answers.length && /介绍|你好|名字|姓名|是谁|做什么|方向|职业|负责|跨境|开发|运营|about|name|hello|hi\b/.test(text)) {
    include(profile.bio, "about");
  }
  return answers.length
    ? {text:answers.join("\n\n"), sources}
    : {text:"目前公开资料还没有覆盖这个问题。你可以问我当前工作、此前实习、礼品开发、Codex 辅助选品、常用工具、库存管理或联系方式。", sources:[]};
}
function ask(raw) {
  const question = raw.trim().slice(0, 400);
  if (!question) return;
  const welcome = $(".chat-welcome");
  if (welcome) welcome.remove();
  addMessage("user", question);
  const answer = answerFor(question);
  addMessage("assistant", answer.text, answer.sources);
  chatLog.scrollTop = chatLog.scrollHeight;
}
$("#chat-form").addEventListener("submit", event => {
  event.preventDefault();
  ask(questionInput.value);
  questionInput.value = "";
  questionInput.focus({preventScroll:true});
});
questionInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $("#chat-form").requestSubmit();
  }
});
$$(".suggestions button").forEach(button => button.addEventListener("click", () => ask(button.textContent)));
$("#reset-chat").addEventListener("click", resetChat);
resetChat();

const views = $$(".view");
const routes = {home:"首页",chat:"资料问答",projects:"经历与实践",products:"产品作品集",about:"简历摘要"};
function showView(focusHeading = false) {
  const requested = location.hash.slice(1);
  if (requested === "main") return;
  const id = Object.hasOwn(routes, requested) ? requested : "home";
  if (id !== "products") lockPortfolio();
  if (projectDialog.open) projectDialog.close();
  views.forEach(view => { view.hidden = view.id !== id; });
  $$(".main-nav a").forEach(link => {
    const active = link.hash === "#" + id;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title = profile.name + " · " + routes[id] + " · " + profile.role;
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
  if (focusHeading) {
    const title = $("#" + id + " h1");
    title.tabIndex = -1;
    title.focus({preventScroll:true});
  }
  updateMotion();
}
window.addEventListener("hashchange", () => showView(true));
window.addEventListener("popstate", () => showView(true));
document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest("a[href^='#']");
  if (!link || !Object.hasOwn(routes, link.hash.slice(1))) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  showView(true);
});
window.addEventListener("load", () => requestAnimationFrame(() => window.scrollTo(0, 0)));
$$("[data-contact-link]").forEach(link => link.addEventListener("click", () => {
  setTimeout(() => {
    const contact = $("#contact");
    contact.scrollIntoView({block:"center", behavior:motion.matches ? "auto" : "smooth"});
    const firstLink = contact.querySelector("a");
    if (firstLink) firstLink.focus({preventScroll:true});
  }, 60);
}));

const canvas = $("#orb-canvas");
const context = canvas?.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let frame = 0;
let previous = -Infinity;
let orbInView = true;
function drawOrb(time) {
  if (!context) return;
  const size = canvas.width, center = size / 2, radius = center - 2, spin = time * .00017;
  context.clearRect(0, 0, size, size);
  for (let ribbon = 1; ribbon < 48; ribbon++) {
    const latitude = Math.PI * ribbon / 48;
    let drawing = false;
    context.beginPath();
    for (let point = 0; point <= 120; point++) {
      const angle = point * Math.PI / 60;
      const wave = Math.sin(angle * 3 + latitude * 4 + spin) * .14 + Math.cos(angle * 5 - latitude * 3 + spin * 2) * .065;
      const y = Math.cos(latitude + wave * Math.sin(latitude));
      const r = Math.sqrt(Math.max(0, 1 - y * y)), z = r * Math.cos(angle), x = r * Math.sin(angle);
      if (z * .91 - y * .414 < 0) { drawing = false; continue; }
      const px = center + radius * x, py = center + radius * (y * .91 + z * .414);
      if (drawing) context.lineTo(px, py); else context.moveTo(px, py);
      drawing = true;
    }
    context.strokeStyle = "rgba(220,241,203," + (.13 + .17 * Math.sin(latitude) ** 2) + ")";
    context.lineWidth = ribbon % 4 === 0 ? 1.3 : .8;
    context.stroke();
  }
}
function animate(time) {
  if (time - previous >= 48) { drawOrb(time); previous = time; }
  frame = requestAnimationFrame(animate);
}
function updateMotion() {
  cancelAnimationFrame(frame);
  if (!context) return;
  if (document.hidden || motion.matches || $("#home").hidden || !orbInView) drawOrb(0);
  else frame = requestAnimationFrame(animate);
}
motion.addEventListener("change", updateMotion);
document.addEventListener("visibilitychange", updateMotion);
if (canvas && "IntersectionObserver" in window) new IntersectionObserver(entries => {
  orbInView = entries[0].isIntersecting;
  updateMotion();
}).observe(canvas);
showView();


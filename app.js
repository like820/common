// Initialize Lucide icons
lucide.createIcons();

// --- Mock Data ---
let guides = [
    {
        id: 'g1',
        title: 'Notebook Making Toolkit',
        version: '1.3',
        author: 'waterlike.tools',
        materials: ['paper', 'ruler', 'needle', 'thread', 'awl', 'bone folder'],
        steps: [
            { simple: 'Prepare the paper by folding it into signatures (groups of 4-5 sheets).', detailed: 'Find scrap paper around the office or print shop. Fold them exactly in the middle. Put thickest paper on the outside for a cover.', image: '' },
            { simple: 'Use the awl to punch holes along the fold of each signature.', detailed: 'You can use a template or ruler to make sure the holes are evenly spaced. Be careful not to tear the paper.', image: '' },
            { simple: 'Thread the needle and start sewing the signatures together.', detailed: 'Use a blunt needle (you can scratch it on concrete to blunt it) and strong thread from a sweater. A kettle stitch works best to keep it tight.', image: '' },
            { simple: 'Press the notebook under heavy weight overnight.', detailed: 'Stack heavy books on top to flatten the spine and make the notebook lay flat when open.', image: '' }
        ],
        parentId: null,
        children: ['g1-fork1']
    },
    {
        id: 'g1-fork1',
        title: 'Notebook Making Toolkit (BRØK Youth Edition)',
        version: '1.0',
        author: 'BRØK',
        materials: ['colored paper', 'ruler', 'safe needles', 'colorful thread', 'stickers'],
        steps: [
            { simple: 'Pick your favorite colored paper and fold into small booklets.', detailed: 'Make sure kids get to choose their favorite colors.', image: '' },
            { simple: 'Punch holes safely using our pre-made jigs.', detailed: 'Jigs prevent accidental pokes.', image: '' },
            { simple: 'Sew together using bright, thick thread.', detailed: 'Thick thread is easier for small hands.', image: '' },
            { simple: 'Decorate the cover with stickers and drawings.', detailed: 'This is the fun part!', image: '' }
        ],
        parentId: 'g1',
        children: []
    }
];

// --- State ---
let currentGuideId = null;
let currentStepIndex = 0;
let isForking = false;
let makerParentId = null;
let makerSteps = [];
let currentMakerStepIndex = 0;
let currentView = 'library';
let globalDisclosureLevel = 1;

// --- DOM Elements ---
const views = {
    library: document.getElementById('view-library'),
    guideOverview: document.getElementById('view-guide-overview'),
    guideStep: document.getElementById('view-guide-step'),
    makerStep: document.getElementById('view-maker-step'),
    makerOverview: document.getElementById('view-maker-overview')
};

const bottomNavContent = document.getElementById('bottom-nav-content');

// Form inputs
const makerInputSimple = document.getElementById('maker-step-simple');
const makerInputDetailed = document.getElementById('maker-step-detailed');
const makerInputImage = document.getElementById('maker-step-image');
const makerInputTitle = document.getElementById('maker-guide-title');
const makerInputMaterials = document.getElementById('maker-guide-materials');

// Companion Elements
const companionContainer = document.getElementById('companion-container');
const companionSpeech = document.getElementById('companion-speech');
const companionAvatar = document.getElementById('companion-avatar');

// --- Companion Logic ---
const encouragementMessages = [
    "You can make it!",
    "You're doing great!",
    "Take your time, no rush.",
    "Wow, look at you go!",
    "Mistakes are just happy accidents!",
    "Almost there!",
    "Learning is a process, keep it up!"
];
let hideCompanionTimeout;

function giveEncouragement() {
    clearTimeout(hideCompanionTimeout);
    const randomMsg = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
    companionSpeech.textContent = randomMsg;
    companionSpeech.classList.add('show');
    companionAvatar.classList.add('speaking');

    hideCompanionTimeout = setTimeout(() => {
        companionSpeech.classList.remove('show');
        companionAvatar.classList.remove('speaking');
    }, 3500);
}

companionAvatar.addEventListener('click', giveEncouragement);
companionAvatar.addEventListener('keydown', (e) => { if(e.key === 'Enter') giveEncouragement(); });

// Optional random trigger every 30s if idle in Step view
setInterval(() => {
    if (currentView === 'guideStep' && !companionSpeech.classList.contains('show') && Math.random() > 0.5) {
        giveEncouragement();
    }
}, 30000);


// --- Startup Animation ---
setTimeout(() => {
    document.body.classList.add('started');
    renderBottomNav(); // init nav
}, 2500);

// --- Navigation & Views ---

function getGuide(id) {
    return guides.find(g => g.id === id);
}

function switchView(viewName) {
    const currentEl = views[currentView];
    const nextEl = views[viewName];

    if (currentEl) {
        currentEl.classList.remove('active');
        currentEl.classList.add('exiting');
        setTimeout(() => {
            currentEl.classList.remove('exiting');
            currentEl.classList.add('hidden');
        }, 400); 
    }

    currentView = viewName;
    nextEl.classList.remove('hidden');
    setTimeout(() => {
        nextEl.classList.add('active');
    }, 10);

    // Hide companion globally except on step view (optional, but keeps UI clean)
    if (viewName === 'guideStep' || viewName === 'makerStep') {
        companionContainer.style.display = 'flex';
    } else {
        companionContainer.style.display = 'none';
    }

    if (viewName === 'library') {
        renderLibrary();
    } else if (viewName === 'guideOverview' || viewName === 'guideStep') {
        applyDisclosureLevel();
    }
    
    renderBottomNav();
    lucide.createIcons();
    window.scrollTo(0,0);
}

// --- Dynamic Bottom Nav ---
function renderBottomNav() {
    let html = '';
    
    const sliderHTML = `
        <div class="slider-control">
            <label for="disclosure-slider">Simplicity Level</label>
            <input type="range" id="disclosure-slider" min="1" max="3" value="${globalDisclosureLevel}" tabindex="0">
            <div class="slider-labels">
                <span>simple</span>
                <span>details</span>
                <span>system</span>
            </div>
        </div>
    `;

    if (currentView === 'library') {
        html = `
            <div></div>
            ${sliderHTML}
            <div></div>
        `;
    } 
    else if (currentView === 'guideOverview') {
        html = `
            <button class="btn btn-nav" id="nav-btn-back" tabindex="0"><i data-lucide="arrow-left"></i> Back</button>
            ${sliderHTML}
            <button class="btn btn-primary btn-nav" id="nav-btn-start" tabindex="0">Start <i data-lucide="arrow-right"></i></button>
        `;
    }
    else if (currentView === 'guideStep') {
        const isFirst = currentStepIndex === 0;
        const total = getGuide(currentGuideId).steps.length;
        const isLast = currentStepIndex === total - 1;
        
        html = `
            <button class="btn btn-nav" id="nav-btn-prev" ${isFirst ? 'style="visibility:hidden"' : ''} tabindex="0">
                <i data-lucide="arrow-left"></i> Prev
            </button>
            ${sliderHTML}
            <button class="btn btn-primary btn-nav" id="nav-btn-next" tabindex="0">
                ${isLast ? 'Finish <i data-lucide="check"></i>' : 'Next <i data-lucide="arrow-right"></i>'}
            </button>
        `;
    }
    else if (currentView === 'makerStep') {
        const isFirst = currentMakerStepIndex === 0;
        const isLast = currentMakerStepIndex === makerSteps.length - 1;
        html = `
            <button class="btn btn-nav" id="nav-maker-prev" ${isFirst ? 'style="visibility:hidden"' : ''} tabindex="0">
                <i data-lucide="arrow-left"></i> Prev
            </button>
            <div style="display:flex; gap: 16px;">
                <button class="btn btn-nav" id="nav-maker-cancel" tabindex="0"><i data-lucide="x"></i> Cancel</button>
                <button class="btn btn-primary massive-btn" id="nav-maker-add" tabindex="0">
                    ${isLast ? '<i data-lucide="plus"></i> Add Next Step' : 'Next Step <i data-lucide="arrow-right"></i>'}
                </button>
            </div>
            <button class="btn btn-nav" id="nav-maker-finish" tabindex="0">Finish <i data-lucide="check"></i></button>
        `;
    }
    else if (currentView === 'makerOverview') {
        html = `
            <button class="btn btn-nav" id="nav-maker-back" tabindex="0"><i data-lucide="arrow-left"></i> Back</button>
            <button class="btn btn-nav" id="nav-maker-cancel" tabindex="0"><i data-lucide="x"></i> Cancel</button>
            <div></div> <!-- Spacer -->
        `;
    }

    bottomNavContent.innerHTML = html;
    lucide.createIcons();
    attachNavListeners();
}

function attachNavListeners() {
    const slider = document.getElementById('disclosure-slider');
    if (slider) {
        slider.addEventListener('input', (e) => {
            globalDisclosureLevel = parseInt(e.target.value, 10);
            applyDisclosureLevel();
        });
    }

    const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    };

    bind('nav-btn-back', () => switchView('library'));
    
    bind('nav-btn-start', () => {
        currentStepIndex = 0;
        renderStep();
        switchView('guideStep');
    });

    bind('nav-btn-prev', prevStep);
    bind('nav-btn-next', nextStep);

    bind('nav-maker-cancel', () => switchView(isForking ? 'guideOverview' : 'library'));
    bind('nav-maker-prev', () => {
        saveCurrentMakerStep();
        if (currentMakerStepIndex > 0) {
            currentMakerStepIndex--;
            renderMakerStep();
            renderBottomNav();
        }
    });
    bind('nav-maker-add', () => {
        saveCurrentMakerStep();
        currentMakerStepIndex++;
        if (currentMakerStepIndex >= makerSteps.length) {
            makerSteps.push({ simple: '', detailed: '', image: '' });
        }
        renderMakerStep();
        renderBottomNav();
    });
    bind('nav-maker-finish', () => {
        saveCurrentMakerStep();
        if (!makerSteps.some(s => s.simple.trim() !== '')) {
            alert("Please add some instructions to at least one step.");
            return;
        }
        if (isForking && !makerInputTitle.value) {
            const originalGuide = getGuide(makerParentId);
            makerInputTitle.value = `${originalGuide.title} (My Version)`;
            makerInputMaterials.value = originalGuide.materials.join('\n');
        }
        switchView('makerOverview');
    });
    bind('nav-maker-back', () => switchView('makerStep'));
}

function applyDisclosureLevel() {
    if (globalDisclosureLevel === 1) {
        document.body.classList.add('theme-level-1');
    } else {
        document.body.classList.remove('theme-level-1');
    }

    const allLevelElements = document.querySelectorAll('[data-level]');
    allLevelElements.forEach(el => {
        const elLevel = parseInt(el.getAttribute('data-level'), 10);
        if (globalDisclosureLevel >= elLevel) {
            el.classList.remove('hidden-by-slider');
        } else {
            el.classList.add('hidden-by-slider');
        }
    });
}

// --- Library ---
function renderLibrary() {
    const libraryGrid = document.getElementById('library-grid');
    libraryGrid.innerHTML = `
        <div class="guide-card create-card" id="card-create-guide" tabindex="0">
            <i data-lucide="plus-circle"></i>
            <div class="guide-card-title">Make a Guide</div>
        </div>
    `;
    
    guides.forEach(guide => {
        const card = document.createElement('div');
        card.className = 'guide-card';
        card.tabIndex = 0;
        card.innerHTML = `
            <div class="guide-card-title">${guide.title}</div>
            <div class="guide-card-meta">
                <span>v${guide.version}</span> • <span>by ${guide.author}</span>
            </div>
        `;
        card.addEventListener('click', () => openGuideOverview(guide.id));
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter') openGuideOverview(guide.id); });
        libraryGrid.appendChild(card);
    });

    const createCard = document.getElementById('card-create-guide');
    createCard.addEventListener('click', () => startMakerMode(false));
    createCard.addEventListener('keydown', (e) => { if (e.key === 'Enter') startMakerMode(false); });
    
    lucide.createIcons();
}

function openGuideOverview(id) {
    currentGuideId = id;
    const guide = getGuide(id);
    document.getElementById('overview-title').textContent = guide.title;
    document.getElementById('overview-version').textContent = `v${guide.version}`;
    document.getElementById('overview-author').textContent = `by ${guide.author}`;
    
    // Render checkable materials
    document.getElementById('overview-materials').innerHTML = guide.materials.map((m, index) => `
        <li>
            <label class="material-item">
                <input type="checkbox" id="mat-${index}">
                <span>${m}</span>
            </label>
        </li>
    `).join('');
    
    renderLineageGraph(guide);
    switchView('guideOverview');
}

document.getElementById('btn-fork').addEventListener('click', () => startMakerMode(true));


// --- Guide Step Viewer ---
function renderStep() {
    const guide = getGuide(currentGuideId);
    const step = guide.steps[currentStepIndex];
    const totalSteps = guide.steps.length;

    document.getElementById('step-progress').textContent = `Step ${currentStepIndex + 1} / ${totalSteps}`;
    document.getElementById('step-number-title').textContent = `Step ${currentStepIndex + 1}`;
    
    document.getElementById('step-text-basic').textContent = step.simple;
    document.getElementById('step-detailed-content').textContent = step.detailed || 'No extra tips for this step.';

    const imgContainer = document.getElementById('step-image-container');
    if (step.image && step.image.trim() !== '') {
        imgContainer.innerHTML = `<img src="${step.image}" alt="Step ${currentStepIndex + 1}">`;
        imgContainer.style.display = 'block';
    } else {
        imgContainer.innerHTML = '';
        imgContainer.style.display = 'none';
    }
}

function prevStep() {
    if (currentStepIndex > 0) {
        currentStepIndex--;
        renderStep();
        renderBottomNav();
    }
}

function nextStep() {
    const guide = getGuide(currentGuideId);

    // 25% chance to trigger encouragement when moving forward
    if (Math.random() > 0.75) {
        setTimeout(giveEncouragement, 400);
    }

    if (currentStepIndex < guide.steps.length - 1) {
        currentStepIndex++;
        renderStep();
        renderBottomNav();
    } else {
        switchView('guideOverview');
        globalDisclosureLevel = 3;
        renderBottomNav();
        applyDisclosureLevel();
        window.scrollTo(0, document.body.scrollHeight);
    }
}

function renderLineageGraph(currentGuide) {
    const graphContainer = document.getElementById('overview-lineage-graph');
    let root = currentGuide;
    while(root.parentId) root = getGuide(root.parentId);
    let graphHTML = '';
    
    function buildTree(node, depth, isLastChild, isCurrent) {
        const indent = '  '.repeat(depth);
        const prefix = depth === 0 ? '' : (isLastChild ? '└── ' : '├── ');
        let line = `${indent}${prefix}${node.author}`;
        if (node.id === currentGuide.id) {
            line = `<span class="lineage-node current">${line} <span>v${node.version}</span></span>`;
        } else {
            line = `<span class="lineage-node" tabindex="0" style="cursor:pointer; color:var(--text-muted)" onclick="openGuideOverview('${node.id}')">${line}</span>`;
        }
        graphHTML += line + '\n';
        if (node.children && node.children.length > 0) {
            graphHTML += depth > 0 ? `${indent}    |\n` : `  |\n`;
            node.children.forEach((childId, index) => {
                buildTree(getGuide(childId), depth + 1, index === node.children.length - 1, childId === currentGuide.id);
            });
        }
    }
    buildTree(root, 0, true, root.id === currentGuide.id);
    graphContainer.innerHTML = graphHTML;
}

window.openGuideOverview = openGuideOverview;


// --- Maker Logic ---
function startMakerMode(fork = false) {
    isForking = fork;
    makerParentId = fork ? currentGuideId : null;
    currentMakerStepIndex = 0;
    makerInputTitle.value = '';
    makerInputMaterials.value = '';

    makerSteps = fork ? JSON.parse(JSON.stringify(getGuide(makerParentId).steps)) : [{ simple: '', detailed: '', image: '' }];
    renderMakerStep();
    switchView('makerStep');
}

function renderMakerStep() {
    document.getElementById('maker-step-progress').textContent = `Editing Step ${currentMakerStepIndex + 1} / ${makerSteps.length}`;
    const step = makerSteps[currentMakerStepIndex];
    makerInputSimple.value = step.simple;
    makerInputDetailed.value = step.detailed;
    makerInputImage.value = step.image || '';
}

function saveCurrentMakerStep() {
    if (makerSteps[currentMakerStepIndex]) {
        makerSteps[currentMakerStepIndex].simple = makerInputSimple.value;
        makerSteps[currentMakerStepIndex].detailed = makerInputDetailed.value;
        makerSteps[currentMakerStepIndex].image = makerInputImage.value;
    }
}

document.getElementById('maker-publish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newId = 'g' + Date.now();
    const newGuide = {
        id: newId,
        title: makerInputTitle.value,
        version: '1.0',
        author: 'You (Local Maker)',
        materials: makerInputMaterials.value.split('\n').filter(m => m.trim() !== ''),
        steps: makerSteps.filter(s => s.simple.trim() !== ''),
        parentId: makerParentId,
        children: []
    };
    if (makerParentId) getGuide(makerParentId).children.push(newId);
    guides.push(newGuide);
    openGuideOverview(newId);
});

// Setup init view
renderLibrary();
applyDisclosureLevel();
// Hide companion container immediately until a guide is opened
companionContainer.style.display = 'none';

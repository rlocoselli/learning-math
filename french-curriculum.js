/* French school-year pathway, using grade-appropriate examples. */
(() => {
  const SOURCES = {
    primary: 'https://www.education.gouv.fr/programmes-et-horaires-l-ecole-elementaire-9011',
    college: 'https://www.education.gouv.fr/les-programmes-du-college-470408',
    lycee: 'https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt'
  };
  const q = (question, choices, answer, why) => ({ question, choices, answer, why });
  const grades = [
    { id:'cp', label:'CP', cycle:'Cycle 2 · école élémentaire', focus:'Nombres jusqu’à 100, additions, soustractions et petits problèmes.', source:SOURCES.primary, topics:[], exercises:[
      q('Combien font 7 + 5 ?', ['10','11','12','13'],2,'7 + 3 = 10, puis encore 2 : 12.'),
      q('Combien font 14 − 6 ?', ['6','7','8','9'],2,'14 − 4 = 10, puis − 2 = 8.'),
      q('Dans 43, combien y a-t-il de dizaines ?', ['3','4','7','43'],1,'43, c’est 4 dizaines et 3 unités.'),
      q('Tu as 9 billes et tu en gagnes 3. Combien en as-tu ?', ['11','12','13','14'],1,'9 + 3 = 12 billes.')
    ]},
    { id:'ce1', label:'CE1', cycle:'Cycle 2 · école élémentaire', focus:'Calculs jusqu’à 1 000, tables de multiplication et premiers partages.', source:SOURCES.primary, topics:[], exercises:[
      q('38 + 27 = ?', ['55','65','75','64'],1,'38 + 20 = 58, puis + 7 = 65.'),
      q('72 − 29 = ?', ['41','42','43','44'],2,'72 − 30 = 42, puis + 1 = 43.'),
      q('4 paquets de 5 crayons font combien de crayons ?', ['9','15','20','25'],2,'4 × 5 = 20 crayons.'),
      q('Quelle est la moitié de 18 ?', ['6','8','9','10'],2,'18 partagé en deux parts égales donne 9.')
    ]},
    { id:'ce2', label:'CE2', cycle:'Cycle 2 · école élémentaire', focus:'Opérations posées, multiplication, division et fractions simples.', source:SOURCES.primary, topics:[], exercises:[
      q('247 + 136 = ?', ['373','383','393','483'],1,'247 + 100 + 30 + 6 = 383.'),
      q('6 × 7 = ?', ['36','40','42','48'],2,'6 groupes de 7 font 42.'),
      q('84 ÷ 4 = ?', ['20','21','22','24'],1,'4 × 21 = 84.'),
      q('Quel est le quart de 20 ?', ['4','5','6','10'],1,'20 ÷ 4 = 5.')
    ]},
    { id:'cm1', label:'CM1', cycle:'Cycle 3 · école élémentaire', focus:'Fractions, décimaux, périmètres et problèmes de proportionnalité.', source:SOURCES.primary, topics:[], exercises:[
      q('Combien valent les trois quarts de 20 ?', ['12','15','16','18'],1,'Un quart de 20 vaut 5 ; trois quarts valent 15.'),
      q('2,4 + 1,35 = ?', ['3,39','3,65','3,75','4,15'],2,'2,40 + 1,35 = 3,75.'),
      q('Quel est le périmètre d’un rectangle de 8 cm sur 5 cm ?', ['13 cm','26 cm','40 cm','80 cm'],1,'2 × (8 + 5) = 26 cm.'),
      q('4 stylos coûtent 12 €. Combien coûte 1 stylo ?', ['2 €','3 €','4 €','8 €'],1,'12 ÷ 4 = 3 €.')
    ]},
    { id:'cm2', label:'CM2', cycle:'Cycle 3 · école élémentaire', focus:'Fractions et décimaux, pourcentages simples, aires et proportionnalité.', source:SOURCES.primary, topics:[], exercises:[
      q('12,5 × 4 = ?', ['40','45','50','55'],2,'12,5 × 2 = 25 ; encore × 2 = 50.'),
      q('Combien valent 3/5 de 40 ?', ['16','20','24','32'],2,'40 ÷ 5 = 8 ; 8 × 3 = 24.'),
      q('25 % de 80 = ?', ['10','20','25','40'],1,'25 % correspond au quart ; 80 ÷ 4 = 20.'),
      q('Quelle est l’aire d’un rectangle de 6 cm sur 7 cm ?', ['13 cm²','26 cm²','42 cm²','49 cm²'],2,'6 × 7 = 42 cm².')
    ]},
    { id:'6e', label:'6e', cycle:'Cycle 3 · collège', focus:'Fractions comme nombres, décimaux, proportions et géométrie.', source:SOURCES.college, topics:['arithmetic','percentages-ratios','statistics-data','geometry-basics'], exercises:[
      q('Combien valent 2/3 de 18 ?', ['6','9','12','15'],2,'18 ÷ 3 = 6 ; 6 × 2 = 12.'),
      q('5,2 + 3,45 = ?', ['8,55','8,65','8,75','9,65'],1,'5,20 + 3,45 = 8,65.'),
      q('30 % de 50 = ?', ['10','12','15','20'],2,'10 % de 50 vaut 5 ; 30 % vaut 15.'),
      q('Aire d’un triangle de base 8 cm et de hauteur 5 cm ?', ['13 cm²','20 cm²','40 cm²','80 cm²'],1,'8 × 5 ÷ 2 = 20 cm².')
    ]},
    { id:'5e', label:'5e', cycle:'Cycle 4 · collège', focus:'Nombres relatifs, fractions, calcul littéral et probabilités simples.', source:SOURCES.college, topics:['arithmetic','percentages-ratios','statistics-data','geometry-basics'], exercises:[
      q('−4 + 9 = ?', ['−13','−5','5','13'],2,'Sur la droite des nombres, on avance de 9 à partir de −4 : 5.'),
      q('1/3 + 1/3 = ?', ['1/6','2/6','2/3','1'],2,'Les dénominateurs sont identiques : 1 + 1 = 2 tiers.'),
      q('Si x = 4, combien vaut 3(x + 2) ?', ['12','15','18','24'],2,'3 × (4 + 2) = 3 × 6 = 18.'),
      q('Dans un sac de 5 boules, 2 sont rouges. Probabilité de tirer rouge ?', ['1/5','2/5','3/5','1/2'],1,'2 cas favorables sur 5 cas possibles : 2/5.')
    ]},
    { id:'4e', label:'4e', cycle:'Cycle 4 · collège', focus:'Équations, puissances, nombres relatifs et théorème de Pythagore.', source:SOURCES.college, topics:['arithmetic','fractions','percentages-ratios','statistics-data','geometry-basics','linear-equations'], exercises:[
      q('Résoudre 2x + 3 = 15. x = ?', ['5','6','7','9'],1,'2x = 12, donc x = 6.'),
      q('Triangle rectangle de côtés 3 cm et 4 cm : hypoténuse ?', ['5 cm','6 cm','7 cm','12 cm'],0,'3² + 4² = 25, donc l’hypoténuse vaut 5 cm.'),
      q('(−3) × (−4) = ?', ['−12','−7','7','12'],3,'Le produit de deux nombres négatifs est positif : 12.'),
      q('2⁵ = ?', ['10','16','25','32'],3,'2 × 2 × 2 × 2 × 2 = 32.')
    ]},
    { id:'3e', label:'3e', cycle:'Cycle 4 · collège', focus:'Fonctions, équations, trigonométrie et pourcentages.', source:SOURCES.college, topics:['arithmetic','fractions','percentages-ratios','statistics-data','geometry-basics','linear-equations','trigonometry'], exercises:[
      q('Résoudre 3x + 5 = 20. x = ?', ['4','5','6','7'],1,'3x = 15, donc x = 5.'),
      q('Un article à 50 € est soldé à −20 %. Nouveau prix ?', ['30 €','35 €','40 €','45 €'],2,'20 % de 50 € vaut 10 € ; 50 − 10 = 40 €.'),
      q('Dans un triangle rectangle, sin(30°) = ?', ['0','1/2','√2/2','1'],1,'La valeur remarquable de sin(30°) est 1/2.'),
      q('Si f(x) = 2x + 1, combien vaut f(3) ?', ['5','6','7','8'],2,'f(3) = 2 × 3 + 1 = 7.')
    ]},
    { id:'2de', label:'2de', cycle:'Lycée · seconde générale et technologique', focus:'Fonctions, équations, géométrie repérée et statistiques.', source:SOURCES.lycee, topics:['linear-equations','functions','trigonometry','statistics-data','percentages-ratios'], exercises:[
      q('Les solutions de x² − 5x + 6 = 0 sont…', ['1 et 6','2 et 3','−2 et −3','aucune'],1,'(x − 2)(x − 3) = 0, donc x = 2 ou x = 3.'),
      q('Si f(x) = x², combien vaut f(−3) ?', ['−9','−6','6','9'],3,'(−3)² = 9.'),
      q('Résoudre 2x − 7 > 3.', ['x > 5','x < 5','x > 2','x < 2'],0,'2x > 10, donc x > 5.'),
      q('Pente de la droite passant par (0 ; 1) et (2 ; 5) ?', ['1','2','3','4'],1,'(5 − 1) ÷ (2 − 0) = 2.')
    ]},
    { id:'1re', label:'1re spécialité', cycle:'Lycée · première générale, spécialité maths', focus:'Dérivation, suites, trigonométrie et probabilités.', source:SOURCES.lycee, topics:['functions','quadratic-equations','trigonometry','statistics-data'], exercises:[
      q('Si f(x) = x² + 3x, quelle est f′(x) ?', ['x + 3','2x + 3','2x² + 3','3x²'],1,'La dérivée de x² est 2x et celle de 3x est 3.'),
      q('Si f′(x) = 2x + 3, combien vaut f′(2) ?', ['5','6','7','8'],2,'2 × 2 + 3 = 7.'),
      q('Suite uₙ = 3 + 2n. Combien vaut u₅ ?', ['10','11','13','15'],2,'u₅ = 3 + 2 × 5 = 13.'),
      q('Événements indépendants : P(A)=0,5 et P(B)=0,4. P(A∩B)= ?', ['0,1','0,2','0,4','0,9'],1,'0,5 × 0,4 = 0,2.')
    ]},
    { id:'tle', label:'Terminale spécialité', cycle:'Lycée · terminale générale, spécialité maths', focus:'Limites, exponentielle, intégrales et probabilités.', source:SOURCES.lycee, topics:['limits-continuity','derivatives-chain-rule','integration-definite','exponents-logarithms'], exercises:[
      q('Dérivée de e^(2x) ?', ['e^(2x)','2e^(2x)','e^x','2e^x'],1,'La dérivée de e^u est u′e^u ; ici u′ = 2.'),
      q('Intégrale de x entre 0 et 2 ?', ['1','2','3','4'],1,'Une primitive est x²/2 ; 2²/2 − 0 = 2.'),
      q('Si X suit B(4 ; 0,5), combien vaut P(X = 2) ?', ['1/4','3/8','1/2','3/4'],1,'Il y a 6 combinaisons sur 16 issues équiprobables : 6/16 = 3/8.'),
      q('Vers quoi tend (1 + 1/n)ⁿ quand n tend vers +∞ ?', ['0','1','e','+∞'],2,'Cette limite classique définit le nombre e.')
    ]}
  ];
  const $ = id => document.getElementById(id);
  let grade = 'cp', index = 0, correct = 0, answered = false, openStage = 0;
  const stages = [
    { title:'École primaire', years:'CP → CM2', icon:'🌱', grades:grades.slice(0,5) },
    { title:'Collège', years:'6e → 3e', icon:'🧭', grades:grades.slice(5,9) },
    { title:'Lycée', years:'2de → Terminale', icon:'🚀', grades:grades.slice(9) }
  ];
  const current = () => grades.find(item => item.id === grade) || grades[0];
  function readGrade() { try { const saved=localStorage.getItem('frenchSchoolGrade'); if(grades.some(g=>g.id===saved)) return saved; } catch {} return 'cp'; }
  function selectedTopics() { return current().topics; }
  function topicAllowed(id) { return document.documentElement.lang !== 'fr' || selectedTopics().includes(id); }
  function renderPath() {
    const path=$('frPath');path.replaceChildren();
    stages.forEach((stage,stageIndex)=>{
      const section=document.createElement('section');section.className='fr-path-stage';
      const expanded=stageIndex===openStage;section.classList.toggle('is-open',expanded);
      const heading=document.createElement('button');heading.type='button';heading.className='fr-path-stage-head';heading.setAttribute('aria-expanded',String(expanded));heading.addEventListener('click',()=>{openStage=stageIndex;renderPath();});
      const title=document.createElement('h3');title.textContent=`${stage.icon} ${stage.title}`;
      const years=document.createElement('span');years.textContent=stage.years;
      const chevron=document.createElement('span');chevron.className='fr-path-chevron';chevron.setAttribute('aria-hidden','true');chevron.textContent=expanded?'⌄':'›';
      heading.append(title,years,chevron);
      const list=document.createElement('div');list.className='fr-path-grades';
      list.hidden=!expanded;
      stage.grades.forEach(item=>{
        const button=document.createElement('button');button.type='button';button.className='fr-path-grade';
        button.dataset.grade=item.id;
        if(item.id===grade){button.classList.add('is-current');button.setAttribute('aria-current','step');}
        const number=document.createElement('span');number.className='fr-path-number';number.textContent=String(grades.indexOf(item)+1).padStart(2,'0');
        const label=document.createElement('strong');label.textContent=item.label;
        const description=document.createElement('small');description.textContent=item.focus.split(',')[0].replace(/\.$/,'');
        const arrow=document.createElement('span');arrow.className='fr-path-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';
        button.append(number,label,description,arrow);
        button.addEventListener('click',()=>changeGrade(item.id));list.append(button);
      });
      section.append(heading,list);path.append(section);
    });
  }
  function refreshRelated() {
    const french=document.documentElement.lang === 'fr';
    $('frCurriculum').classList.toggle('hidden',!french);
    $('levelNav').classList.toggle('hidden',french || !document.getElementById('topicDetail').classList.contains('hidden'));
    document.querySelector('.quest-card')?.classList.toggle('hidden',french && !selectedTopics().length);
    const heroCta=document.querySelector('.hero-cta');
    if (heroCta) { heroCta.href=french?'#frCurriculum':'#lessonBrowser'; if(french)heroCta.textContent='Choisir ma classe ↓'; }
    document.querySelector('.hero-link')?.classList.toggle('hidden',french && !selectedTopics().length);
    if (!french) {
      document.querySelector('.adventure-map')?.classList.remove('hidden');
      $('lessonBrowser')?.classList.remove('hidden');
      $('videoLibrary')?.classList.remove('hidden');
      document.querySelector('.practice-studio')?.classList.remove('hidden');
    } else {
      const any=selectedTopics().length>0;
      document.querySelector('.adventure-map')?.classList.toggle('hidden',!any);
      $('lessonBrowser')?.classList.toggle('hidden',!any);
      $('videoLibrary')?.classList.toggle('hidden',!any);
      document.querySelector('.practice-studio')?.classList.toggle('hidden',!any);
    }
    if (typeof renderTopicCards==='function') renderTopicCards();
    if (typeof renderContinueCard==='function') renderContinueCard();
    if (typeof renderVideoCards==='function') renderVideoCards();
    if (typeof renderAdventureMap==='function') renderAdventureMap();
    if (typeof renderPracticeTopics==='function') renderPracticeTopics();
  }
  function renderExercise() {
    const item=current(); const container=$('frExercise');
    $('frGradeBadge').textContent=item.label;
    $('frCurrentGrade').textContent=item.label;
    $('frGradeCycle').textContent=item.cycle;
    $('frGradeFocus').textContent=item.focus;
    $('frGradeSource').href=item.source;
    $('frExerciseProgress').textContent=index<item.exercises.length ? `${index+1} / ${item.exercises.length}` : `${correct} / ${item.exercises.length}`;
    $('frRestart').classList.toggle('hidden',index<item.exercises.length);
    container.replaceChildren();
    if (index>=item.exercises.length) {
      const result=document.createElement('div');result.className='fr-exercise-result';result.textContent=`Bravo ! ${correct} bonne${correct>1?'s':''} réponse${correct>1?'s':''} sur ${item.exercises.length}.`;
      container.append(result);return;
    }
    const exercise=item.exercises[index];
    const question=document.createElement('h4');question.textContent=exercise.question;
    const options=document.createElement('div');options.className='fr-options';
    exercise.choices.forEach((choice,n)=>{const button=document.createElement('button');button.type='button';button.textContent=choice;button.className='fr-option';button.addEventListener('click',()=>answer(n));options.append(button);});
    const feedback=document.createElement('p');feedback.className='fr-feedback';feedback.id='frFeedback';feedback.setAttribute('role','status');
    const next=document.createElement('button');next.type='button';next.className='fr-next hidden';next.id='frNext';next.textContent=index===item.exercises.length-1?'Voir mon résultat →':'Question suivante →';next.addEventListener('click',()=>{index+=1;answered=false;renderExercise();});
    container.append(question,options,feedback,next);
  }
  function answer(choice) {
    if(answered)return;answered=true;
    const exercise=current().exercises[index], good=choice===exercise.answer;if(good)correct+=1;
    document.querySelectorAll('.fr-option').forEach((button,n)=>{button.disabled=true;if(n===exercise.answer)button.classList.add('correct');else if(n===choice)button.classList.add('wrong');});
    $('frFeedback').textContent=(good?'✓ Exact ! ':'✗ Pas encore. ')+exercise.why;
    $('frFeedback').classList.add(good?'correct':'wrong');
    $('frNext').classList.remove('hidden');
  }
  function changeGrade(next) {
    if(!grades.some(item=>item.id===next))return;
    grade=next;index=0;correct=0;answered=false;
    openStage=stages.findIndex(stage=>stage.grades.some(item=>item.id===grade));
    try{localStorage.setItem('frenchSchoolGrade',grade);}catch{}
    $('frGrade').value=grade;
    renderPath();renderExercise();refreshRelated();
  }
  window.FrenchCurriculum={get grade(){return grade;}, topicAllowed, refreshRelated};
  document.addEventListener('DOMContentLoaded',()=>{
    const select=$('frGrade');grades.forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=item.label;select.append(option);});
    grade=readGrade();openStage=stages.findIndex(stage=>stage.grades.some(item=>item.id===grade));select.value=grade;select.addEventListener('change',()=>changeGrade(select.value));
    $('frRestart').addEventListener('click',()=>changeGrade(grade));
    document.querySelectorAll('.lang-btn').forEach(button=>button.addEventListener('click',refreshRelated));
    renderPath();renderExercise();refreshRelated();
  });
})();

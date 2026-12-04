import { Chess } from './vendor/chess.js/chess.js';

const $ = id => document.getElementById(id);
const words = {
  en: { kicker:'PLAY AND LEARN', title:'Games for curious minds', intro:'Practice arithmetic, play chess against the computer, and try quick logic games.', profile:'Your player profile', login:'Sign in with AUDELA', logout:'Sign out', needLogin:'Sign in to save your avatar and play chess with a friend.', loginSetup:'Account sign-in needs AUDELA configuration in the deployment.', name:'Player name', avatar:'Choose an avatar', save:'Save profile', saved:'Profile saved!', chess:'Chess', chessDesc:'Learn and play against the computer', brain:'Brain games', brainDesc:'Short memory and logic challenges', online:'Chess with a friend', onlineIntro:'Create a private room and share its code, or join a friend’s room. Both players sign in.', create:'Create room', code:'Invitation code', join:'Join room', waiting:'Waiting for a friend to join…', white:'White', black:'Black', yourTurn:'Your turn', theirTurn:'Friend’s turn', finished:'Game finished: {result}', copy:'Share this code: {code}', leave:'Close board', ready:'Sign in to create or join a room.', error:'Could not complete that action. Try again.', invalid:'Check the invitation code or turn.', roomReady:'Room ready. Send the code to your friend.', copyButton:'Copy invite link', copied:'Invite link copied!' },
  pt: { kicker:'JOGUE E APRENDA', title:'Jogos para mentes curiosas', intro:'Pratique aritmética, jogue xadrez contra o computador e experimente desafios de lógica.', profile:'Seu perfil de jogador', login:'Entrar com AUDELA', logout:'Sair', needLogin:'Entre para salvar seu avatar e jogar xadrez com um amigo.', loginSetup:'O login precisa ser configurado no AUDELA Deploy.', name:'Nome do jogador', avatar:'Escolha um avatar', save:'Salvar perfil', saved:'Perfil salvo!', chess:'Xadrez', chessDesc:'Aprenda e jogue contra o computador', brain:'Jogos de raciocínio', brainDesc:'Desafios curtos de memória e lógica', online:'Xadrez com amigos', onlineIntro:'Crie uma sala privada e compartilhe o código, ou entre na sala de um amigo. Ambos precisam entrar na conta.', create:'Criar sala', code:'Código de convite', join:'Entrar na sala', waiting:'Aguardando um amigo entrar…', white:'Brancas', black:'Pretas', yourTurn:'Sua vez', theirTurn:'Vez do amigo', finished:'Partida encerrada: {result}', copy:'Compartilhe este código: {code}', leave:'Fechar tabuleiro', ready:'Entre na conta para criar ou entrar numa sala.', error:'Não foi possível completar a ação. Tente novamente.', invalid:'Confira o código ou a vez de jogar.', roomReady:'Sala pronta. Envie o código ao seu amigo.', copyButton:'Copiar convite', copied:'Convite copiado!' },
  fr: { kicker:'JOUEZ ET APPRENEZ', title:'Des jeux pour les esprits curieux', intro:'Entraînez-vous au calcul, jouez aux échecs contre l’ordinateur et essayez des défis de logique.', profile:'Votre profil de joueur', login:'Se connecter avec AUDELA', logout:'Se déconnecter', needLogin:'Connectez-vous pour enregistrer votre avatar et jouer aux échecs avec un ami.', loginSetup:'La connexion doit être configurée dans AUDELA Deploy.', name:'Nom du joueur', avatar:'Choisissez un avatar', save:'Enregistrer le profil', saved:'Profil enregistré !', chess:'Échecs', chessDesc:'Apprenez et jouez contre l’ordinateur', brain:'Jeux cérébraux', brainDesc:'Petits défis de mémoire et de logique', online:'Échecs entre amis', onlineIntro:'Créez une salle privée et partagez son code, ou rejoignez un ami. Les deux joueurs doivent se connecter.', create:'Créer une salle', code:'Code d’invitation', join:'Rejoindre', waiting:'En attente d’un ami…', white:'Blancs', black:'Noirs', yourTurn:'À vous de jouer', theirTurn:'À votre ami de jouer', finished:'Partie terminée : {result}', copy:'Partagez ce code : {code}', leave:'Fermer le plateau', ready:'Connectez-vous pour créer ou rejoindre une salle.', error:'Action impossible. Réessayez.', invalid:'Vérifiez le code ou le tour de jeu.', roomReady:'Salle prête. Envoyez le code à votre ami.', copyButton:'Copier le lien', copied:'Lien copié !' }
};
const tr = (key, vars={}) => (words[document.documentElement.lang] || words.en)[key].replace(/\{(\w+)\}/g,(_,n)=>vars[n]??'');
let auth = {authenticated:false,loginConfigured:false};
let avatar = '🦊';
let room = null;
let selected = null;
let poller = null;
const chess = new Chess();
const pieces = {wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
async function api(path, data) {
  const response = await fetch(path, data ? {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)} : {credentials:'same-origin'});
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'request_failed');
  return result;
}
function message(text) { $('roomMessage').textContent = text; }
function translate() {
  for (const [id,key] of Object.entries({gamesKicker:'kicker',gamesTitle:'title',gamesIntro:'intro',profileTitle:'profile',profileNameLabel:'name',avatarLabel:'avatar',profileSave:'save',chessLinkTitle:'chess',chessLinkDesc:'chessDesc',brainLinkTitle:'brain',brainLinkDesc:'brainDesc',onlineTitle:'online',onlineIntro:'onlineIntro',roomCreate:'create',roomCodeLabel:'code',roomJoin:'join',roomLeave:'leave',roomCopy:'copyButton'})) $(id).textContent = tr(key);
  $('authButton').textContent = auth.authenticated ? tr('logout') : tr('login');
  $('profileStatus').textContent = auth.authenticated ? '' : tr(auth.loginConfigured ? 'needLogin' : 'loginSetup');
  $('onlineStatus').textContent = room ? room.status : '';
  if (!room && !auth.authenticated) message(tr('ready'));
  if (room) drawRoom();
}
function avatarChoices() {
  $('avatarChoices').replaceChildren();
  ['🦊','🐼','🐸','🐱','🐻','🦁','🐧','🐰'].forEach(icon=>{
    const label=document.createElement('label'); const input=document.createElement('input'); input.type='radio';input.name='avatar';input.value=icon;input.checked=icon===avatar;
    const span=document.createElement('span');span.textContent=icon;label.append(input,span);$('avatarChoices').append(label);
  });
}
async function authChanged(event) {
  auth=event.detail;
  $('authButton').disabled=!auth.authenticated&&!auth.loginConfigured;
  $('profileForm').classList.toggle('hidden',!auth.authenticated);
  $('onlineLobby').classList.toggle('hidden',!auth.authenticated);
  if (auth.authenticated) {
    try {
      const [profile,record] = await Promise.all([api('/api/profile'),api('/api/records')]);
      try {
        const key=`arithmeticImported_${auth.accountId}`;
        if (!localStorage.getItem(key)) {
          const local=JSON.parse(localStorage.getItem('arithmeticRecordsV1')||'{}');
          if (Object.keys(local).length) record.records=(await api('/api/records/import',{records:local})).records;
          localStorage.setItem(key,'1');
        }
      } catch { /* Existing account records remain available. */ }
      $('profileName').value=profile.profile.name;
      avatar=profile.profile.avatar; avatarChoices();
      window.ArithmeticGameRecords?.setRemote(record.records);
      const code=new URLSearchParams(location.search).get('room');
      if(code) await loadRoom(code.toUpperCase());
    } catch { $('profileStatus').textContent=tr('error'); }
  } else { window.ArithmeticGameRecords?.clearRemote(); clearInterval(poller); room=null; $('onlineGame').classList.add('hidden'); }
  translate();
}
async function loadRoom(code) {
  try {
    try { room=(await api(`/api/chess/room?code=${encodeURIComponent(code)}`)).room; }
    catch { room=(await api('/api/chess/join',{code})).room; }
    selected=null;drawRoom();$('onlineGame').classList.remove('hidden');clearInterval(poller);poller=setInterval(refreshRoom,2000);message('');
  } catch { $('roomCode').value=code;message(tr('invalid')); }
}
async function refreshRoom() {
  if (!room || document.hidden) return;
  try { room=(await api(`/api/chess/room?code=${room.code}`)).room; drawRoom(); }
  catch { clearInterval(poller); message(tr('error')); }
}
function drawRoom() {
  if (!room) return;
  chess.reset();
  for(const move of room.moves) chess.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]||'q'});
  $('whitePlayer').textContent=`${room.white.avatar} ${room.white.name} · ${tr('white')}`;
  $('blackPlayer').textContent=room.black ? `${room.black.avatar} ${room.black.name} · ${tr('black')}` : tr('waiting');
  $('roomShareCode').textContent=room.code;
  $('roomTurn').textContent=room.status==='waiting'?tr('waiting'):room.status==='finished'?tr('finished',{result:room.result||'—'}):tr(room.turn===room.role?'yourTurn':'theirTurn');
  $('onlineStatus').textContent=room.status;
  const board=$('onlineBoard'); board.replaceChildren();
  const flipped=room.role==='black';
  for(let row=0;row<8;row++) for(let col=0;col<8;col++) {
    const file='abcdefgh'[flipped?7-col:col], rank=flipped?row+1:8-row, square=`${file}${rank}`;
    const piece=chess.get(square);const button=document.createElement('button');button.type='button';button.className=`online-square ${(row+col)%2?'dark':'light'}${selected===square?' selected':''}`;
    button.textContent=piece?pieces[piece.color+piece.type]:'';button.setAttribute('aria-label',`${square}${piece?' '+piece.type:''}`);
    button.disabled=room.status!=='playing'||room.turn!==room.role;
    button.addEventListener('click',()=>squareClick(square));board.append(button);
  }
}
async function squareClick(square) {
  const own=room.role==='white'?'w':'b';const piece=chess.get(square);
  if (!selected) { if(piece?.color===own){selected=square;drawRoom();} return; }
  if (selected===square){selected=null;drawRoom();return;}
  if(piece?.color===own){selected=square;drawRoom();return;}
  const move=chess.moves({square:selected,verbose:true}).find(item=>item.to===square);
  if(!move){selected=null;drawRoom();return;}
  const uci=selected+square+(move.flags.includes('p')?'q':'');
  try { room=(await api('/api/chess/move',{code:room.code,move:uci})).room; selected=null;drawRoom(); }
  catch { selected=null;message(tr('invalid'));await refreshRoom(); }
}
document.addEventListener('DOMContentLoaded',()=>{
  avatarChoices();translate();window.addEventListener('math-auth-state',authChanged);
  $('profileForm').addEventListener('submit',async event=>{event.preventDefault();try{const selectedAvatar=document.querySelector('input[name="avatar"]:checked')?.value;const data=await api('/api/profile',{name:$('profileName').value,avatar:selectedAvatar});avatar=data.profile.avatar;$('profileStatus').textContent=tr('saved');}catch{$('profileStatus').textContent=tr('error');}});
  $('roomCreate').addEventListener('click',async()=>{try{room=(await api('/api/chess/create',{})).room;history.replaceState(null,'',`?room=${room.code}#multiplayer`);$('onlineGame').classList.remove('hidden');drawRoom();message(tr('roomReady'));clearInterval(poller);poller=setInterval(refreshRoom,2000);}catch{message(tr('error'));}});
  $('roomJoinForm').addEventListener('submit',async event=>{event.preventDefault();try{room=(await api('/api/chess/join',{code:$('roomCode').value.trim().toUpperCase()})).room;history.replaceState(null,'',`?room=${room.code}#multiplayer`);$('onlineGame').classList.remove('hidden');drawRoom();message('');clearInterval(poller);poller=setInterval(refreshRoom,2000);}catch{message(tr('invalid'));}});
  $('roomCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(`${location.origin}/games.html?room=${room.code}#multiplayer`);message(tr('copied'));}catch{message(tr('copy',{code:room.code}));}});
  $('roomLeave').addEventListener('click',()=>{clearInterval(poller);room=null;history.replaceState(null,'','games.html#multiplayer');$('onlineGame').classList.add('hidden');message('');});
  document.querySelectorAll('.lang-btn').forEach(button=>button.addEventListener('click',translate));
  window.addEventListener('arithmetic-finished',async event=>{if(!auth.authenticated)return;try{const result=await api('/api/records',event.detail);window.ArithmeticGameRecords?.setRemote(result.records);}catch{ /* Local record remains visible. */ }});
});

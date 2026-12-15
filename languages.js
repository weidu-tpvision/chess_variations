const translations={
 fr:{
  brand:'Échecs',language:'Langue',modes:'Modes de jeu',menu:'Mode de jeu',offline:'Jeu local · Hors ligne',
  restart:'Nouvelle partie',local:'À deux',bot:'Ordinateur',rulesTitle:'Règles du jeu',moveTitle:'Historique',undo:'Annuler',flip:'Retourner',
  replace:'Remplacer la partie en cours ?',reset:'Recommencer',promotion:'Promotion du pion',hole:'Trou',
  empty:'Aucun coup joué',you:'Vous',draw:'Partie nulle',won:' gagnants',mate:' · Mat',thinking:'Réflexion…',
  turn:c=>'Aux '+c,check:' · Échec !',required:' · Prise obligatoire',
  names:{P:'Pion',Q:'Dame',K:'Roi',R:'Tour',B:'Fou',N:'Cavalier'},side:{w:'Blancs',b:'Noirs'},
  legend:{fusion:'Cercle violet · Fusion possible',holes:'Le chiffre indique le nombre d’arrivées.'},
  variants:Object.fromEntries(Object.entries(modes).map(([key,[title,,rules]])=>[key,[title,rules]]))
 },
 en:{
  brand:'Chess',language:'Language',modes:'Game modes',menu:'Game mode',offline:'Local play · Offline',
  restart:'New game',local:'Two players',bot:'Computer',rulesTitle:'How to play',moveTitle:'Move history',undo:'Undo',flip:'Flip board',
  replace:'Replace the current game?',reset:'Restart',promotion:'Promote your pawn',hole:'Hole',
  empty:'No moves yet',you:'You',draw:'Draw',won:' wins',mate:' · Checkmate',thinking:'Thinking…',
  turn:c=>c+' to move',check:' · Check!',required:' · Must capture',
  names:{P:'Pawn',Q:'Queen',K:'King',R:'Rook',B:'Bishop',N:'Knight'},side:{w:'White',b:'Black'},
  legend:{fusion:'Purple ring · Fusion available',holes:'The number shows how many times a piece has landed here.'},
  variants:{
   classic:['Classic','Standard chess rules apply. Checkmate your opponent’s king to win.'],
   lose:['Antichess','Win by losing all your pieces or having no legal moves. You must capture whenever possible. The king is an ordinary piece and cannot castle.'],
   fusion:['Fusion','Move onto a friendly piece to combine their moves. Only two unfused pieces can merge. Kings and pawns cannot merge. Win by checkmate.'],
   mini:['Mini chess','Each side has two rooks, one knight, one bishop, a queen, a king and six pawns. Win by checkmate. No castling or double pawn moves.'],
   maxi:['Grand chess','Each side gets an extra knight, bishop and two pawns. When castling, the king still moves two squares toward the rook. Win by checkmate.'],
   wing:['Kingside','Play on files e through h only. You can still castle kingside. Checkmate the opposing king to win.'],
   holes:['Fragile squares','Landings by both sides count. On the third landing, the square and the piece disappear. Holes block sliding pieces. Kings cannot fall into holes. Win by checkmate.']
  }
 }
}
let lang='fr'
try{if(localStorage.getItem('chessLab.language')==='en')lang='en'}catch{}
let tr=translations[lang]

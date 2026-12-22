"""American Arts and Crafts joints, about 1890 to 1920. Each entry lists the sources that support it. Read by data.py.
The sources were read as text through a search tool, not page by page; that is said on the page too."""
from entries import entries
PW = 'https://www.popularwoodworking.com/'; FW = 'https://www.finewoodworking.com/'; GB = 'https://www.gutenberg.org/files/'
SM = 'https://www.stickleymuseum.org/collections/s/'; CH = 'https://chipstone.org/article.php/'; ME = 'https://www.metmuseum.org/art/collection/search/'
VC = 'https://www.voorheescraftsman.com/product/'
S = {
 # museums, scholars, records
 'met.side': ('Metropolitan Museum, Stickley sideboard table, about 1901', ME + '7509'),
 'met.lib': ('Metropolitan Museum, Stickley library table, about 1906', ME + '4786'),
 'met.rose': ('Metropolitan Museum, Rose Valley library table, 1904', ME + '14282'),
 'met.greene': ('Metropolitan Museum, Greene and Greene armchair', ME + '14434'),
 'sm.415': ('Stickley Museum, bungalow library table no. 415', SM + 'wrought/item/2493'),
 'sm.550': ('Stickley Museum, writing desk no. 550', SM + 'circa/item/1498'),
 'sm.616': ('Stickley Museum, dresser no. 616', SM + 'onlinecollection/item/1485'),
 'sm.621': ('Stickley Museum, chest of drawers no. 621', SM + 'onlinecollection/item/2882'),
 'sm.desk': ('Stickley Museum, partners\u2019 desk', SM + 'circa/item/1481'),
 'sm.saw': ('Stickley Museum, sawhorse', SM + 'onlinecollection/item/2082'),
 'cathers': ('David Cathers, Stickley Style (sample text, Library of Congress)', 'https://catdir.loc.gov/catdir/enhancements/fy0640/99024774-s.html'),
 'cooke': ('Edward S. Cooke Jr., The Collaboration of the Greenes and the Halls (Chipstone, 1993)', CH + '388/American-Furniture-1993/Scandinavian-Modern-Furniture-in-the-Arts-and-Crafts-Period:-The-Collaboration-of-the-Greenes-and-the-Halls'),
 'price': ('William Lightfoot Price: His Furniture and Its Context (Chipstone, 2012)', CH + '638/American-Furniture-2012/William-Lightfoot-Price:-His-Furniture-and-Its-Context'),
 'habs': ('Historic American Buildings Survey, Gamble House, CA-1981', 'https://www.loc.gov/item/ca0279'),
 'byrd': ('Head, Heart and Hand at Byrdcliffe (Arts and Crafts Collector)', 'https://artsandcraftscollector.com/collectors-article/head-heart-and-hand-at-byrdcliffe-an-early-arts-and-crafts-utopia/'),
 'fake': ('If It\u2019s Too Good To Be True (Arts and Crafts Collector)', 'https://artsandcraftscollector.com/journey-article/if-its-too-good-to-be-true/'),
 'pbs': ('Antiques Roadshow, L. and J. G. Stickley Morris chair, about 1917', 'https://www.pbs.org/wgbh/roadshow/appraisals/morris-chair-by-leopold-john-george-stickley-ca-1917/'),
 'coonley': ('steinerag.com, Frank Lloyd Wright chairs', 'http://www.steinerag.com/flw/Artifact%20Pages/Chairs.htm'),
 'soth': ('Sotheby\u2019s, Charles Rohlfs, 2012', 'http://www.sothebys.com/en/auctions/ecatalogue/2012/20th-century-design-n08830/lot.225.html'),
 'mil': ('The Artistic Furniture of Charles Rohlfs in Milwaukee (Antiques and the Arts Weekly)', 'https://antiquesandthearts.com/merican-originals-the-artistic-furniture-of-charles-rohlfsin-milwaukee/'),
 # period manuals
 'win1': ('H. H. Windsor, Mission Furniture, How to Make It, part 1 (1909)', GB + '23770/23770-h/23770-h.htm'),
 'win2': ('H. H. Windsor, Mission Furniture, How to Make It, part 2 (1910)', GB + '23991/23991-h/23991-h.htm'),
 'win3': ('H. H. Windsor, Mission Furniture, How to Make It, part 3 (1912)', GB + '23666/23666-h/23666-h.htm'),
 'noyes': ('William Noyes, Handwork in Wood (1910)', GB + '20846/20846-h/20846-h.htm'),
 # makers and writers today
 'pw.question': ('Popular Woodworking, The Question of Through-tenons', PW + 'techniques/joinery/the-question-of-through-tenons'),
 'pw.clean': ('Popular Woodworking, Make Clean Through-Mortises', PW + 'techniques/make-clean-through-mortises/'),
 'pw.mag': ('Popular Woodworking, Joint Design on the Stickley Magazine Stand', PW + 'techniques/joint-design-on-the-stickley-magazine-stand/'),
 'pw.morris': ('Popular Woodworking, Gustav Stickley Morris Chair', PW + 'article/gustav-stickley-morris-chair/'),
 'pw.onken': ('Popular Woodworking, Morris Chair', PW + 'projects/morris_chair/'),
 'pw.210': ('Popular Woodworking, Detailed Drawings of the Stickley #210', PW + 'design-matters/detailed-drawings-of-the-stickley-210/'),
 'pw.grove': ('Popular Woodworking, Grove Park Inn Round Tabouret', PW + 'techniques/grove_park_tabouret/'),
 'pw.two': ('Popular Woodworking, A Tale of Two Tabourets', PW + 'projects/a_tale_of_two_tabourets/'),
 'pw.inside': ('Popular Woodworking, Inside Greene and Greene Furniture', PW + 'projects/inside-greene-and-greene-furniture/'),
 'pw.drawers': ('Popular Woodworking, Gamble House Drawers', PW + 'editors-blog/gamble-house-drawers/'),
 'pw.gg': ('Popular Woodworking, Greene and Greene Furniture Details', PW + 'design-matters/greene-and-greene-furniture-details/'),
 'pw.chest': ('Popular Woodworking, Stickley Chest of Drawers', PW + 'projects/stickley-chest-of-drawers/'),
 'pw.legs': ('Popular Woodworking, 4-Sided Quartersawn Legs', PW + 'techniques/4-sided-quartersawn-legs/'),
 'pw.details': ('Popular Woodworking, Stickley Morris Chairs, A Close Look at Details', PW + 'editors-blog/stickley-morris-chairs-%E2%80%94-a-close-look-at-details/'),
 'pw.mull': ('Popular Woodworking, Why This Detail Was Abandoned', PW + 'projects/why-this-detail-was-abandoned/'),
 'pw.deco': ('Popular Woodworking, When Arts and Crafts Joinery Becomes Decoration', PW + 'editors-blog/when-arts-and-crafts-joinery-becomes-decoration/'),
 'pw.lim': ('Popular Woodworking, Build an Arts and Crafts Bookcase', PW + 'projects/build-an-arts-crafts-bookcase/'),
 'pw.roy': ('Popular Woodworking, Tusk-tenon Bookrack', PW + 'projects/tusk-tenon-bookrack/'),
 'wc.70': ('Woodcraft, Stickley Music Cabinet', 'https://www.woodcraft.com/blogs/cabinetry-furniture-making/stickley-music-cabinet'),
 'fw.arch': ('Fine Woodworking, From the Archives: Greene and Greene Style and History', FW + '2026/07/08/from-the-archives-greene-and-greene-style-and-history'),
 'fw.legs': ('Fine Woodworking, Stickley-Style Legs', FW + '1996/12/01/stickley-style-legs'),
 'fw.morris': ('Fine Woodworking, Craftsman-Style Comfort in a Morris Chair', FW + 'project-guides/chairs-benches-and-stools/craftsman-style-comfort-in-a-morris-chair'),
 'fw.bow': ('Fine Woodworking, Build a Bow-Arm Morris Chair', FW + 'project-guides/chairs-benches-and-stools/build-a-bow-arm-morris-chair'),
 'fw.rohlfs': ('Fine Woodworking, Capturing Charles Rohlfs\u2019s Arts and Crafts Style', FW + '2025/05/12/capturing-charles-rohlfs-arts-and-crafts-style'),
 'fw.hall': ('Fine Woodworking, Charles Rohlfs Hall Chair', FW + 'readerproject/2025/01/16/charles-rohlfs-hall-chair'),
 'fw.finger': ('Fine Woodworking, Arts and Crafts Finger Joinery', FW + '2006/08/01/arts-and-crafts-finger-joinery'),
 'fw.lim': ('Fine Woodworking, Limbert Coffee Table', FW + 'project-guides/tables-and-desks/episode-8-assembly'),
 'fw.lib': ('Fine Woodworking, library table after Stickley catalogues (2001)', 'https://finewoodworking.com/projectplans/011149071.pdf'),
 'fw.scarf': ('Fine Woodworking forum, Greene & Greene Table', FW + 'forum/greene-greene-table'),
 'wwj.desk': ('Woodworker\u2019s Journal, Arts and Crafts Limbert Desk', 'https://www.woodworkersjournal.com/arts-crafts-limbert-desk-project-plan/'),
 'stu.house': ('Stu\u2019s Woodworks, Housed Tenons', 'https://stuswoodworks.com/design-elements/2009/08/13/housed-tenons/'),
 'stu.drawer': ('Stu\u2019s Woodworks, Historically Accurate Arts and Crafts Drawer', 'https://stuswoodworks.com/arts-and-crafts-movement/2009/03/07/historically-accurate-arts-and-crafts-drawer/'),
 'tic': ('This Is Carpentry, The Thorsen House', 'https://www.thisiscarpentry.com/2011/05/13/thorsen-house/'),
 'pegs': ('Pegs and Splines, Greene and Greene', 'https://www.pegsandsplines.com/greene-and-greene.html'),
 'study': ('Study.com, Gamble House in Pasadena', 'https://study.com/academy/lesson/gamble-house-architecture-history-interior.html'),
 # dealers and collectors
 'v.book': ('Voorhees Craftsman, L. and J. G. Stickley bookcase, about 1906 to 1912', VC + '58/L.&J.G.%20Stickley%20Original%20Vintage%20Oak%20Bookcase%20Circa%201906%20to%201912.html'),
 'v.triple': ('Voorhees Craftsman, Gustav Stickley triple door bookcase, 1902 to 1903', VC + '470/Rare%20Gustav%20Stickley%20Early%20triple%20door%20mitered%20mullion%20bookcase,%20original%20finish,%20signed.%201902-1903.html'),
 'v.bros': ('Voorhees Craftsman, Stickley Brothers two door bookcase', VC + '469/Stickley%20Brothers%20two%20door%20bookcase.html'),
 'v.tab': ('Voorhees Craftsman, replica of the Eastwood tabouret', VC + '149/Accurate%20Replica%20Rare%20Gustav%20Stickley%20Eastwood%20Tabourette.html'),
 'v.desk': ('Voorhees Craftsman, Gustav Stickley writing desk, 1902', 'http://www.voorheescraftsman.com/product/381/Early%20Gustav%20Stickley%20Writing%20Desk%201902.html'),
 'joe': ('joenevo.net, early Gustav Stickley chest of drawers', 'https://joenevo.net/product/superb-antique-early-gustav-stickley-chest-of-drawers-w5489/'),
 'la.arm': ('LiveAuctioneers, Stickley Brothers Quaint armchair', 'https://www.liveauctioneers.com/price-result/stickley-bros-quaint-furniture-oak-armchair/'),
 'gs.bed': ('gustav-stickley.com, beds', 'https://gustav-stickley.com/furniture/beds.html'),
 'toomey': ('Toomey & Co., spindle Morris chair no. 369, about 1905', 'https://www.toomeyco.com/auctions/2023/03/early-20th-century-design/102'),
 'm636': ('marks4antiques, Gustav Stickley tables', 'https://marks4antiques.com/price-guides/gustav-stickley-library-table'),
}
T, E, fam, grp, _e = entries(S)
GUS = 'Gustav Stickley'; LJG = 'L. & J. G. Stickley'; BRO = 'Stickley Brothers'; LIM = 'Charles Limbert'; ROY = 'Roycroft'; ROH = 'Charles Rohlfs'; GG = 'Greene and Greene'; HALL = 'Peter and John Hall'; ROSE = 'Rose Valley'; FLW = 'Frank Lloyd Wright, Prairie School'
def e(id, en, gloss, use, how, force, src, makers=(), pieces=(), example='', show='', moves='', evidence='', **k):
    _e(id, None, None, None, en, use, how, force, src, gloss=gloss, makers=list(makers), pieces=list(pieces), example=example, show=show, moves=moves, evidence=evidence, **k)
PLANS = 'modern plans only'
BOTH = 'period and modern'

# ---------------------------------------------------------------- tenons that show
fam('us-tenon', en='mortise and tenon')
grp('us-through', en='tenons that show')
e('keyed-tenon', 'Keyed through tenon', 'a tenon that passes right through and is held by a loose wedge',
  'Stretchers and shelves of tables, bookcases, desks and book racks.',
  'The tenon goes through the upright and stands well out on the far side. A tapered key drops through a slot in it. The slot begins just inside the outer face, so the key bears on the upright and draws the shoulder up tight.',
  'The key resists a pull on the stretcher, and needs no glue. The wood beyond the slot is the weak place: it can split out if it is short.',
  'met.side met.lib win1 noyes sm.415 fw.rohlfs pw.roy',
  [GUS, LJG, ROH, ROY], ['library table', 'sideboard', 'bookcase', 'sawhorse', 'chair'], 'Gustav Stickley\u2019s six-legged library table, about 1906',
  'Often both. It is a real knock-down joint, but the Metropolitan Museum says that Stickley\u2019s early pieces show such parts for decoration.',
  'In a shelf, Windsor makes the mortise 1/8 inch wider than the tenon on each side, so that the shelf does not split as it shrinks.',
  BOTH, also=['tenon-and-key', 'tusk tenon', 'keyed mortise and tenon', 'keyed tenon'], var='Rohlfs carved the wedges. For Roycroft we found only modern copies of its keyed pieces.')
e('keyed-shelf', 'Shelf on two keyed tenons', 'a wide shelf held at each end by two tenons and two keys',
  'Bookcase shelves and book troughs, where the shelf holds the two sides together.',
  'Two tenons side by side go through each end piece, and each has its own key.',
  'Two tenons keep a wide board flat against the side and stop it from twisting.',
  'win3 win1 v.book', [LJG], ['bookcase', 'book trough'], 'L. & J. G. Stickley bookcase, about 1906 to 1912',
  'It holds the case together.', 'The mortises are wider than the tenons, so the shelf can move.', BOTH, also=['double-key tenon', 'double keyed tenon'])
e('flush-tenon', 'Flush through tenon', 'a tenon that passes through and is cut level with the face',
  'Sides of desks and cases. It took the place of the earlier keyed tenons that stood out.',
  'The tenon ends in the plane of the outer face, so that only its end grain shows. On Stickley\u2019s desk no. 550 one lies flat at the top and two stand upright below.',
  'Glue on the long cheeks holds it. Without a key or a pin it has little else against a pull.',
  'sm.550 pw.question', [GUS], ['desk'], 'Gustav Stickley writing desk no. 550, about 1902 to 1904',
  'Structural, and meant to be seen.', evidence='museum record of a period piece')
e('pinned-through-tenon', 'Pinned through tenon', 'a tenon that stands a little proud, with a wooden pin across it',
  'Rails and legs of chairs, settles and tables.',
  'The tenon passes through the leg and stands out a little, with its edges bevelled. A round pin goes through the leg and the tenon.',
  'The pin stops the rail from pulling out even if the glue fails. The long tenon resists racking.',
  'cathers pw.210 pw.morris fw.morris pw.question la.arm joe', [GUS, BRO], ['Morris chair', 'settle', 'chest of drawers', 'armchair'], 'Gustav Stickley settle no. 210',
  'Structural, and shown on purpose.', evidence=BOTH, also=['pegged through tenon'],
  var='The work was not always neat. One signed Gustav Stickley rocker has through mortises with rough, unsquared ends and a gap.')
e('twin-through-tenon', 'Twin through tenon', 'two tenons on one shelf, each pinned from the edge',
  'Top and bottom shelves of magazine stands.',
  'Two short tenons at the end of the shelf go through the side. A pin from the front edge and a pin from the back edge hold them.',
  'It ties the two sides together at top and bottom. In the magazine stand the low stretchers take the racking.',
  'pw.mag', [GUS], ['magazine stand'], 'Gustav Stickley magazine stand no. 79',
  'Structural. The middle shelves show no dado, and the writers suspect dowels there.', evidence='study of surviving pieces', unsure='Only one source found, but it is a study of original pieces.')
e('wedged-tenon', 'Wedged through tenon', 'a leg that comes up through the top, split and wedged',
  'Legs of small tables, up through the top.',
  'The end of the leg is sawn down its middle. When it is in place a wedge is driven into the cut, and the two halves spread into a mortise that widens towards the outside. Then it is cut level.',
  'Once spread, the tenon is wider than the hole it came through, so it cannot go back.',
  'noyes v.tab', [GUS], ['tabouret'], 'Eastwood tabouret (known to us from a replica)',
  'Structural.', 'The wedge stands across the grain of the top, so that it presses on end grain and does not split the board.', BOTH,
  unsure='Noyes describes the joint in 1910. For its use by Stickley we have only a dealer\u2019s account of a replica.')
e('arm-over-post', 'Post through the arm', 'the top of the leg passes through the flat arm of the chair',
  'Front and back legs of Morris chairs and settles.',
  'The leg is cut down to a shouldered tenon, which goes through a mortise in the arm and stands slightly above it. Small dowels from the edge of the arm pin it.',
  'The shoulders carry the arm and the weight on it. Windsor calls it better than a lag screw.',
  'win1 win2 pw.morris fw.morris', [GUS], ['Morris chair', 'settle', 'rocker'], '',
  'Structural, and the most visible joint in the chair.', evidence=BOTH,
  var='Modern plans for the bent arm cut a wedge from the arm and glue it under the front, so that the mortises stay upright.')
e('pull-pin-tenon', 'Tenon with a pull pin', 'a rail held by a pin that can be taken out again',
  'Front and back rails of a large settle, so that it can be taken apart.',
  'The sides are glued for good. The long rails have through tenons, held by large pins of about 7/8 by 4 5/8 inches that pull out.',
  'The pin does the work of the glue.', 'pw.210', [GUS], ['settle'], 'Gustav Stickley settle no. 210', 'Structural.',
  evidence='drawings of a period piece', model=False, why='The source gives the size of the pin, but not clearly where it runs.', unsure='Only one source found.')
e('rose-valley-pin', 'Loose tenon with a carved pin', 'a trestle joint that comes apart when its carved pin is pulled',
  'Trestle tables made at Rose Valley, near Philadelphia.',
  'The tenon is not glued. A carved pin, sometimes a small figure, holds it in its mortise. When the pins are out the table comes apart and can be moved.',
  'The pin carries any pull. The shop used almost no glue.',
  'met.rose price', [ROSE, 'William L. Price'], ['library table', 'trestle table'], 'Rose Valley library table, 1904',
  'Structural, and carved. The Chipstone study says that Price always used working joints.', evidence='museum record of a period piece', also=['loose mortise and tenon'],
  model=False, why='The sources describe the pins, but not their direction or the shape of the tenon. The keyed through tenon is close to it.')

grp('us-hidden', en='tenons that do not show')
e('pinned-blind-tenon', 'Pinned blind tenon', 'a tenon that stops inside the leg, with only the pin to be seen',
  'Rails, posts and doors.',
  'The tenon ends inside the leg. A wooden pin goes in from the face and through the tenon.',
  'The pin keeps the joint from pulling apart. A blind tenon is shorter than a through tenon, so it has less glue surface.',
  'noyes win2 pw.clean wc.70 byrd', [GUS, 'Byrdcliffe'], ['chair', 'table', 'cabinet door'], '', 'Structural.', evidence=BOTH, also=['pegged tenon', 'stub tenon with pin'],
  var='It is often said that these pins were drawbored, which means that the holes are set a little out of line to pull the joint tight. We found no source that shows this in an original piece. Byrdcliffe furniture was largely made by hand, with mortise, tenon and dovetail joints.')
e('housed-tenon', 'Housed tenon', 'the whole end of the rail is let into the leg',
  'Aprons, rails and legs of Greene and Greene furniture.',
  'The full end of the rail sits in a shallow recess that fits closely. A shorter tenon goes on behind it into a deeper mortise. X-rays showed that this inner mortise is rough and loose.',
  'The close fit of the recess holds the rail in place and hides the joint line. The bearing is on the full rail, not only on the tenon.',
  'cooke stu.house', [GG, HALL], ['table', 'chair'], '', 'Structural.', evidence='X-rays of period pieces', also=['housed mortise and tenon'],
  var='It is older than the Greenes. It appears in their work mostly after they began to work with the Halls.')
e('doweled-rail', 'Doweled rail', 'round pegs in place of a tenon',
  'Rails and posts of plain and cheaper pieces.',
  'The end of the rail is cut square. Dowels, three to a joint in Windsor\u2019s plan, go half into the rail and half into the post.',
  'It is quick to make. Each dowel has little glue on long grain, so it can work loose: in one old Morris chair the front and back rails came loose after about a century.',
  'win1 pw.onken pw.clean', ['Onken', 'home builders'], ['chair', 'Morris chair'], 'An Onken Morris chair, copied in Popular Woodworking', 'Structural but hidden. Some doweled pieces have a false peg outside, to suggest a tenon.', evidence=BOTH, also=['dowel joint'])

grp('us-show', en='for show')
e('applied-tenon-end', 'Applied tenon end', 'a block on the outside that looks like a through tenon',
  'Cheaper factory pieces, later alterations and fakes.',
  'The real joint inside is something else, here a blind tenon. A small block of end grain is glued or nailed to the outside of the post.',
  'The block does no work at all.',
  'pw.clean fake', ['unnamed makers'], ['bookcase'], 'A bookcase with false tenons, fixed with small nails under wood filler', 'Wholly for show.', evidence='remarks by later writers', also=['false tenon', 'fake through tenon'],
  unsure='The sources name no workshop. We found no proof that the known makers did this.')

# ---------------------------------------------------------------- posts
fam('us-post', en='posts and boards')
grp('us-figure', en='posts with figure on every side')
e('quadralinear-post', 'Quadralinear post', 'four quartersawn boards mitred round a core',
  'Legs of chairs, settles and tables.',
  'White oak cut on the quarter shows its ray figure on two faces only. Here four such boards are joined at the corners round a square core, so that all four sides show it. A step in each mitre keeps the boards from sliding as they are clamped.',
  'It is a way to build a post, not to join two parts. The glue lines run the full length at the corners, where they hardly show.',
  'pbs pw.details pw.legs fw.legs', [LJG, 'Leopold Stickley'], ['Morris chair', 'settle', 'table'], 'L. & J. G. Stickley Morris chair, about 1917',
  'It is made for the look of the wood.', evidence=BOTH, also=['quadrilinear post', 'four-piece post'],
  var='Some sources count four pieces and some five, with the core. Modern makers use a lock mitre.')
e('veneered-post', 'Veneered post', 'boards glued face to face, with a thin quartersawn face over the joint lines',
  'Legs of Morris chairs, settles and tables.',
  'Two or three quartersawn boards are glued together to make the thickness. The sides that show the glue lines are then covered with quartersawn veneer.',
  'The veneer can crack along the glue line below it, because the boards under it move differently.',
  'pw.morris pw.legs fw.legs', [GUS], ['Morris chair', 'table'], '', 'It is made for the look of the wood.', evidence='study of period pieces', also=['laminated leg'], var='The veneer is drawn thicker here than it would be.')
grp('us-boards', en='boards edge to edge')
e('splined-top', 'Splined boards', 'a loose strip in two grooves joins the boards',
  'Table tops, and tops and shelves of cases.',
  'A groove is cut along each edge. A thin strip of wood, half in each groove, lines the boards up and is glued in. It shows at the end of the top.',
  'It adds glue surface, and keeps the faces level.',
  'pw.grove v.bros noyes', [LIM, LJG, BRO], ['table', 'bookcase'], 'Stickley Brothers two-door bookcase', 'Structural.', evidence=BOTH, also=['spline joint', 'slip-feather'])
e('shallow-tongue', 'Shallow tongue and groove', 'a low ridge on one board fits a groove in the next',
  'Table tops from Gustav Stickley\u2019s shops.',
  'A short tongue is cut on the edge of one board and a groove in the other. The same shops also used plain glued edges.',
  'The tongue is so short that the glue carries most of the load. A spline is stronger.',
  'pw.grove', [GUS], ['table', 'tabouret'], 'Tabouret no. 603, at the Grove Park Inn', 'Structural.', evidence='study of a period piece', unsure='Only one source found.')
e('chamfered-boards', 'Chamfered boards', 'boards with bevelled edges, so that each joint is a V',
  'Backs of bookcases, sides and backs of chests, and undersides of drawers.',
  'The corners of each board are planed off, so that a V runs down each joint. The boards here are simply butted, as the Stickley Museum records for a drawer bottom.',
  'It makes a plain joint look intended, and hides small gaps as the boards shrink.',
  'v.book v.triple sm.621 joe', [GUS, LJG], ['bookcase', 'chest of drawers'], 'Gustav Stickley triple-door bookcase, 1902 to 1903', 'The V is for looks. Later backs were plywood panels.', 'Each board can move by itself.', evidence='records of period pieces', also=['V-groove back', 'V-jointed boards'],
  var='The listings do not say whether the edges of the backs have a tongue or a spline inside.')
e('butterfly-key', 'Butterfly key', 'a double dovetail let in across a joint',
  'Doors, and table tops of wide boards.',
  'A key shaped like two dovetails, tail to tail, is let into the face across the joint. Its grain runs across the joint.',
  'The flare on each side stops the boards from moving apart. It is only as strong as its narrow waist.',
  'met.side met.rose price noyes', [GUS, ROSE], ['sideboard', 'library table'], 'Gustav Stickley sideboard, about 1901',
  'On Stickley\u2019s sideboard doors the Metropolitan Museum calls it a show of structure for decoration. At Rose Valley it held table tops.', evidence='museum records of period pieces', also=['butterfly joint', 'double dovetail', 'double-dovetail key'])
e('breadboard-end', 'Breadboard end', 'a cross piece on the end of a top, free to let it move',
  'Tops of tables and desks by Greene and Greene.',
  'A tongue on the top sits in a groove in the end piece, without glue. Screws hold it and can slide in slots. Square ebony plugs hide them. At each side a strip of ebony covers the joint and strengthens it. The end piece stands a little proud.',
  'It keeps a wide top flat.',
  'pw.inside cooke pw.gg', [GG, HALL], ['table', 'desk', 'bench'], '', 'Structural. The plugs and strips are decoration that also covers real parts.',
  'A wide top shrinks and swells across its grain, and the end piece hardly changes its length. The unglued tongue and the slots let the top slide.', evidence='study of period pieces', also=['breadboard', 'clamped end', 'batten end'], var='Other Hall pieces use slotted washers or metal buttons for the same purpose.')

# ---------------------------------------------------------------- corners and drawers
fam('us-corner', en='corners and drawers')
grp('us-drawer', en='drawers')
e('half-blind-dovetail', 'Half-blind dovetail', 'dovetails that do not show on the drawer front',
  'Sides and fronts of drawers.',
  'Tails on the side fit sockets cut into the back of the front. A thin lap of the front covers their ends.',
  'The flared tails hold when the drawer is pulled by its front.',
  'sm.616 sm.621 sm.desk noyes', [GUS], ['dresser', 'chest of drawers', 'desk'], 'Gustav Stickley dresser no. 616, about 1901 to 1902', 'Structural.', evidence='museum records of period pieces', also=['lap dovetail'],
  var='Gustav Stickley\u2019s firm cut dovetails by hand until 1902, and then by machine. Its inventory of January 1903 lists a dovetailing machine.')
e('swedish-joint', 'Blind tongue and rabbet', 'a hidden tongue on the drawer front holds the side',
  'Drawers made by the Halls for Greene and Greene.',
  'A tongue behind the front goes into a groove cut across the side. The front runs past and covers the end of the side. It is all cut on a table saw or shaper.',
  'The tongue hooks the side and stands the pull on the front. It is quick, and hidden from the front.',
  'cooke stu.drawer pw.inside', [GG, HALL], ['desk', 'case furniture'], 'Desk for the Pratt house', 'Structural.', evidence='study of period pieces', also=['Swedish joint', 'half-blind tongue and rabbet', 'blind tongue-and-groove drawer joint'],
  var='A worker of the Halls called it a \u201cSwedish joint\u201d. None of the Halls\u2019 furniture has dovetailed drawers.')
e('center-guide', 'Center drawer guide', 'one strip under the drawer keeps it straight',
  'Drawers in Stickley chests and in cabinets by the Halls.',
  'A strip is fixed under the middle of the drawer. It slides in a channel on the frame or dust panel below.',
  'The drawer cannot skew sideways, even if its opening is too wide.',
  'cooke pw.chest', [GUS, HALL, GG], ['chest of drawers', 'chiffonier'], '', 'Structural. It was a fairly new idea at the time.', evidence=BOTH, also=['centre guide', 'center-guided drawer'], var='The channel here is made from one piece with the panel. In the originals it is a separate strip.')
grp('us-case', en='corners')
e('greene-finger-joint', 'Greene and Greene finger joint', 'unequal fingers that stand proud, with ebony plugs',
  'Corners of cases and drawer fronts, and boxes on lamps.',
  'Fingers of two boards interlock. They differ in width, with a larger one in the middle. Their ends are rounded and stand out from the face. Screws hold them, and square ebony plugs hide the screws.',
  'The fingers give long glue faces and hook the two boards together. The screws strengthen the joint.',
  'cooke fw.finger pw.drawers pw.inside', [GG, HALL], ['chiffonier', 'drawer', 'chandelier'], 'Chiffonier for the Gamble house', 'Structural, and shown on purpose. On the Gamble house drawers each plug covers a screw.', evidence='study of period pieces', also=['finger joint', 'box joint'])
e('splined-mitre', 'Splined mitre', 'two parts meet at an angle, with a thin strip across the joint',
  'The corner where a chair arm meets the front post.',
  'Both parts are cut at half the angle. A thin loose strip sits in a slot across the joint.',
  'A plain mitre is weak, because glue holds badly on slanting end grain. The strip gives it long grain across the joint.',
  'cooke noyes', [GG, HALL], ['armchair'], 'Dining chairs by Greene and Greene', 'Structural, and hidden.', evidence='study of period pieces', also=['splined miter', 'miter with spline'], var='The size and place of the strip are ours.')
e('dovetailed-top-rail', 'Dovetailed top rail', 'a rail laid over a leg and held by one dovetail',
  'The front rail above a drawer, in tables and desks.',
  'A thin dovetail at the end of the rail drops into a socket in the top of the leg. The table top covers it.',
  'It ties the two legs together. Nothing but the top holds it down.',
  'fw.lib wwj.desk fw.lim', [], ['library table', 'desk', 'coffee table'], '', 'Structural, and hidden.', evidence=PLANS, unsure='Known to us only from modern plans after Stickley and Limbert designs.', also=['lapped dovetail rail'])
e('exposed-dovetail', 'Exposed dovetail', 'dovetails left in plain sight as ornament',
  'Early Craftsman furniture.',
  'Stickley named the dovetail, with the mortise, the tenon and the key, as a part of the structure that is fit to be the decoration.',
  '', 'sm.415 cathers', [GUS], ['table'], '', 'Structural and shown on purpose.', evidence='period text', also=['through dovetail'],
  model=False, why='No source found shows a case corner of this kind clearly enough. \u201cDouble dovetail\u201d in some texts means a butterfly key.', unsure='The texts name it, but give no plain example.')

# ---------------------------------------------------------------- laps, grooves
fam('us-lap', en='laps, grooves and frames')
grp('us-cross', en='crossings')
e('cross-lap', 'Cross lap', 'two stretchers cross, each cut half through',
  'Stretchers of tabourets and round tables.',
  'Each stretcher loses half its depth where they cross. One drops over the other and the edges end up level.',
  'It keeps the legs square to each other. The stretcher with its notch on the lower side is the weaker one when loaded from above.',
  'win1 pw.two noyes met.lib m636', [GUS], ['tabouret', 'round table'], 'Tabouret with arched stretchers, the standard form by 1904', 'Structural.', evidence=BOTH, also=['half lap', 'halved joint'],
  var='On some round tables the curved stretchers are stacked and held by a peg, as on no. 636, about 1909. The Metropolitan Museum\u2019s six-legged table also has overlapping stretchers.')
e('lapped-mullions', 'Half-lapped glazing bars', 'thin bars of a glass door, crossing in one plane',
  'Glass doors of bookcases and music cabinets.',
  'The bars are T-shaped in section. The wide faces show in front, and the glass sits behind them. At the crossing each bar is cut half away, and the upright one runs through on the face.',
  'The lap keeps the thin bars in line. The glass and the frame carry most of the load.',
  'wc.70 pw.deco pw.mull', [GUS], ['music cabinet', 'bookcase'], 'Music cabinet no. 70', 'Structural.', evidence=PLANS + ', and photographs of originals', also=['half-lapped mullion', 'muntin lap'])
e('mitred-mullion', 'Mitred mullion', 'glazing bars whose crossing shows as points',
  'Glass doors of the earliest Craftsman bookcases and cabinets.',
  'From the front the bars meet in mitres and look like a simple cut. Something behind has to hold them in line.',
  'It is hard to make and to clamp, because plain mitres slide as they are pressed together. It was dropped within a few years.',
  'pw.mull pw.deco wc.70 v.triple', [GUS], ['bookcase', 'music cabinet'], 'Gustav Stickley triple-door bookcase, 1902 to 1903', 'The mitre is for looks.', evidence='period pieces and modern copies', also=['mitered mullion'],
  model=False, why='The sources describe how it looks and how a modern maker solved it, not how the originals were cut inside.')
grp('us-groove', en='grooves and housings')
e('stopped-dado', 'Stopped dado', 'a groove for a shelf that ends short of the front edge',
  'Shelves of magazine stands and bookcases.',
  'The shelf sits in a groove across the side. The groove stops 1/2 inch from the front edge, and the shelf is notched to hide it. Windsor makes the groove 1/4 inch deep.',
  'It carries weight well. Only glue holds it against a pull, so other shelves must tie the sides.',
  'win1 pw.mag', ['home builders'], ['magazine stand', 'bookcase'], 'Windsor\u2019s magazine stand, 1909', 'Structural, and hidden.', evidence='period plans', also=['gain', 'housing', 'dado'],
  var='On surviving Stickley stands no. 79 there is no sign of dados. The one in the magazine article is a modern change.')
e('posts-in-rails', 'Posts let into the rails', 'shallow grooves in the rail for the legs to sit in',
  'Tabourets and round tables in home plans.',
  'Grooves only 1/8 inch deep are cut across the rails, and the legs set into them.',
  'The grooves make the frame stiff. The keys, screws or tenons do the holding.',
  'win1 win3', ['home builders'], ['tabouret', 'round table'], '', 'Structural.', evidence='period plans',
  model=False, why='We could read the text but not see the drawings, and the text alone leaves the shape open.')
e('floating-panel', 'Panel in a grooved frame', 'a loose panel held by a frame',
  'Ends of chests, wardrobes and desks, and doors.',
  'Grooves run round the inside of the frame. The panel sits in them without glue. The rails have tenons that go into the uprights.',
  'The frame gives the strength and the panel fills it.',
  'win2 win3 pw.chest', [GUS, 'home builders'], ['chest of drawers', 'wardrobe', 'door'], '', 'Structural.', 'The panel stops short of the bottom of the grooves, so it can swell and shrink across its grain.', evidence=BOTH, also=['frame and panel'])
e('limbert-shelf', 'Shelf through slab legs', 'the ends of the shelf come out through wide flat legs',
  'Small tables with slab legs in the manner of Limbert.',
  'The shelf passes through mortises in the legs. In one modern version corbels lock it in place.',
  '', 'fw.lim', [LIM], ['table'], '', 'Structural.', evidence=PLANS,
  model=False, why='Known only from one modern version, and the way the corbels lock it is not described closely enough.', unsure='Only one source found, and it is modern.')

# ---------------------------------------------------------------- chairs
fam('us-chair', en='slats, spindles and brackets')
grp('us-rack', en='slats and spindles')
e('slats-in-rails', 'Slats let into the rails', 'flat uprights whose whole ends sit in the rails',
  'Backs and sides of chairs and settles.',
  'Each rail has a row of deep mortises. The slats have no shoulders: the whole end goes in, which is easier to fit. The top rail goes on last.',
  'The slats stiffen the frame. The rails and posts hold them in.',
  'win1 pw.morris', [GUS, 'home builders'], ['Morris chair', 'settle', 'armchair'], '', 'Structural.', evidence=BOTH, also=['slat back'], var='Other makers cut a tenon with shoulders on each slat.')
e('spindles', 'Spindles in rails', 'a close row of thin uprights in sockets',
  'Chairs, settles and beds of about 1905 to 1910.',
  'Each spindle sits in a small socket in the lower and the upper rail.',
  'Glue was used at times, but the rails alone keep the spindles in place.',
  'gs.bed toomey coonley', [GUS, FLW], ['Morris chair', 'side chair', 'bed', 'crib'], 'Gustav Stickley spindle Morris chair no. 369, about 1905', 'Mostly for looks. A few spindles would hold as well.', evidence='records of period pieces', also=['spindle back'],
  var='Wright\u2019s low-back chair for the Coonley house has seven upright spindles. We found no source that links the two makers\u2019 joints. The square section is our choice; the sources do not give it.')
grp('us-bracket', en='brackets')
e('corbel', 'Corbel in a groove', 'a curved bracket between the leg and the arm',
  'Under the arms of Morris chairs and settles, and on bookcases after Limbert.',
  'A shallow tongue on the back of the corbel sits in a groove down the leg. The groove is open at the top and the arm closes it.',
  'It helps to carry the overhang of the arm.',
  'fw.bow pw.lim pw.morris', [LIM, GUS], ['Morris chair', 'settle', 'bookcase'], '', 'It supports the arm, and it is also there for its line.', evidence=PLANS, also=['bracket'],
  unsure='The groove is known to us from modern plans. Another builder only glues and screws the corbel.')

# ---------------------------------------------------------------- metal and plugs
fam('us-metal', en='screws, plugs and tops')
grp('us-plug', en='screws under plugs')
e('ebony-plug', 'Square ebony plug', 'a black square that may hide a screw, or nothing',
  'Joints of Greene and Greene chairs, tables and cases.',
  'Here a tenon is held by a screw, and a square plug of ebony closes the hole. Its face is slightly rounded and stands proud.',
  'The screw holds. The plug does not.',
  'fw.arch pw.inside cooke pw.drawers met.greene', [GG, HALL], ['armchair', 'table', 'chiffonier'], 'Armchair for the Blacker house', 'Mixed. Many plugs sit in small mortises of their own and cover nothing. On breadboard ends and drawers they do cover screws.', evidence='study of period pieces', also=['ebony peg', 'plug'],
  var='The Metropolitan Museum sees Japanese influence in the pegs and brackets of the Greenes. That is about the look, not about this joint.')
e('plugged-screw', 'Screw under a faceted plug', 'an oak stud that covers a screw',
  'Hall chairs, desks and other slender work by Charles Rohlfs.',
  'The parts are often too thin for a good tenon. A screw goes through one part into the other, and a plug with a cut, pointed head closes the hole.',
  'The screw does the holding. In end grain it holds less well than in long grain.',
  'fw.rohlfs fw.hall soth mil', [ROH], ['hall chair', 'desk'], '', 'The plug is ornament. It looks like the peg of a joint, but hides a screw.', evidence='study by modern makers', also=['faceted plug', 'peg'],
  var='The larger cases and some chairs by Rohlfs do have keyed tenons, and a late chiffonier has through tenons.')
grp('us-top', en='fixing the top')
e('figure-eight', 'Figure-eight fastener', 'a small iron plate that holds the table top',
  'Tops of Gustav Stickley\u2019s tables and tabourets.',
  'One round of the plate is let into the top of the rail and screwed down. The other is screwed up into the table top.',
  'It holds the top down and cannot be seen.',
  'pw.grove', [GUS], ['tabouret', 'table'], 'Tabouret no. 603', 'Structural, and hidden. Collectors look for it as a sign of his shop.', 'The plate can swing a little on its screw, so the top can shrink and swell.', evidence='study of a period piece', also=['figure-8 fastener'], unsure='Only one good source found.')

# ---------------------------------------------------------------- houses
fam('us-house', en='in houses')
grp('us-greene-house', en='Greene and Greene houses')
e('greene-scarf', 'Keyed scarf', 'a long joint that makes one beam or rail out of two',
  'Beams and wood trim in the Gamble house and other houses by Greene and Greene.',
  'Two lengths are cut to hook together and are locked with keys.',
  '', 'pegs study fw.scarf tic', [GG, HALL], ['house', 'beam'], 'Gamble house, Pasadena, 1908 to 1909', 'Said to be both structural and decorative.', evidence='remarks by visitors and makers', also=['scarf joint', 'double keyed scarf'],
  var='Such scarfs are much older than the Greenes. We found no source that ties this one to a particular Japanese joint.',
  model=False, why='The sources agree that it is there, but none gives its cut.', unsure='The sources are modern and not scholarly.')
e('gamble-stair', 'Pegged and splined stair', 'a wooden stair that shows how it is joined',
  'The main stair of the Gamble house.',
  'The Historic American Buildings Survey calls it all of wood, pegged, splined and doweled, with a solid teak rail. Another visitor notes brass screws under wooden plugs.',
  '', 'habs', [GG, HALL], ['house', 'stair'], 'Gamble house, Pasadena, 1908 to 1909', 'Structural, and shown on purpose, though some screws are hidden.', evidence='survey of the house',
  model=False, why='The survey names the kinds of joint but does not describe one closely.', unsure='The sources differ on the hidden screws.')

TRADITION = dict(id='america', en='American Arts and Crafts', families=T,
 basis='The shape was built from descriptions like these, read as text. It was not checked against measured drawings or photographs. Sizes are approximate.')

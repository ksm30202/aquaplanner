# English text of the five search-intent guides (r166)
EN = {}
AUTHOR_EN = 'By Seongmin Kim · December 6, 2026'

EN['article-start.html'] = dict(
title='Starting your first aquarium: what to buy and the order to set it up',
desc='What you need for a first aquarium, the order to set it up, how long cycling takes and when the first fish can go in, with the mistakes beginners make most often.',
card='The equipment a first aquarium needs, the order to set it up, and when the first fish can go in.',
body=lambda pre, fig: f'''
<p>The most common mistake with a first aquarium is <b>buying the tank and the fish on the same day</b>. Water that fish can live in is not made by filling a tank from the tap: the filter needs a few weeks for bacteria to settle in. This guide walks through everything from the shopping list to the first fish, in order. Keeping to the order alone prevents most of the losses people see in their first month.</p>
{fig('sim-start','A beginner setup in a 60 cm tank, tried out in the Sujoda simulator')}
<h2>Decide first: what you will keep and how big the tank is</h2>
<p>Choose the animals before you buy anything. Small tropical fish such as guppies and neon tetras, cherry shrimp, goldfish and turtles all need different tank sizes and equipment. For a first tank, a <b>45–60 cm tank (roughly 40–65 L)</b> is the best choice. Small tanks look easier, but the less water there is, the faster temperature and water quality swing, which makes them harder to run. How many fish each size can hold is covered in <a href="{pre}article-tank-size.html">How many fish per tank size</a>.</p>
<h2>Shopping checklist</h2>
<table class="facts"><thead><tr><th>Item</th><th>Needed?</th><th>What to look for</th></tr></thead><tbody>
<tr><td>Tank</td><td>Essential</td><td>Check the width of the spot and the weight the furniture can carry first. A filled 60 cm tank weighs around 80 kg.</td></tr>
<tr><td>Filter</td><td>Essential</td><td>A hang-on-back, sponge or canister filter sized for the tank. See <a href="{pre}article-filter.html">choosing a filter</a> for a comparison.</td></tr>
<tr><td>Heater</td><td>Essential for tropical fish</td><td>About 1 W per litre. Goldfish, native coldwater fish and white clouds can go without one indoors.</td></tr>
<tr><td>Light</td><td>Essential with plants</td><td>Without plants, a basic light for viewing is enough.</td></tr>
<tr><td>Substrate</td><td>Recommended</td><td>Aqua soil for planted tanks; fine sand for corydoras and other fish that dig through the bottom.</td></tr>
<tr><td>Dechlorinator</td><td>Essential</td><td>Chlorine in tap water harms fish and filter bacteria. Use it at every water change.</td></tr>
<tr><td>Thermometer</td><td>Essential</td><td>It is the first thing to tell you a heater has failed.</td></tr>
<tr><td>Water test kit</td><td>Strongly recommended</td><td>You need ammonia, nitrite and nitrate readings to know when cycling is finished.</td></tr>
<tr><td>Water-change tools</td><td>Essential</td><td>A siphon, a bucket used only for the tank, and a net.</td></tr>
</tbody></table>
<h2>Setting up, step by step</h2>
<ol>
<li><b>Choose the spot.</b> Out of direct sunlight, level, and close to a socket. A filled tank cannot be moved, so decide carefully. Put a tank mat underneath.</li>
<li><b>Add the substrate.</b> Rinse sand and gravel until the water runs clear; do not rinse aqua soil. Sloping it from low at the front to high at the back adds depth.</li>
<li><b>Place wood and rocks.</b> Put the large pieces in before the water. See <a href="{pre}article-layout.html">layout basics</a> for composition.</li>
<li><b>Fill with water.</b> Pour slowly onto a plate or a plastic sheet so the substrate is not dug up. Add dechlorinator.</li>
<li><b>Plant.</b> Planting is easiest with the tank about half full. Start with <a href="{pre}article-plants-beginner.html">easy plants</a>.</li>
<li><b>Install and switch on the equipment.</b> Fit the filter and heater and turn them on. Only switch a heater on when it is under water.</li>
<li><b>Cycle the tank.</b> From here the filter runs for 2–6 weeks without fish.</li>
</ol>
<h2>Cycling: the most important step, and the one most often skipped</h2>
<p>Fish waste and leftover food release <b>ammonia</b>, which is highly toxic. Once enough bacteria have grown in the filter, they turn ammonia into nitrite and then into nitrate, which is far less harmful. Growing those bacteria is called cycling, and it usually takes 2–6 weeks. It is finished when ammonia and nitrite both read 0 and nitrate starts to show. The full process and how the readings move are explained in <a href="{pre}article-cycle.html">Cycling a new tank</a>.</p>
<p>The water often turns cloudy during cycling, and in most cases that is normal. See <a href="{pre}article-cloudy-water.html">Cloudy aquarium water</a> for what to do by cause.</p>
<h2>Adding the first fish</h2>
<ul>
<li><b>Do not add them all at once.</b> Start with about a third of the planned number and add the rest in batches one to two weeks apart, so the bacteria have time to catch up with the extra waste.</li>
<li><b>Start with hardy species.</b> Pick from <a href="{pre}article-beginner-fish.html">10 easy fish for beginners</a>.</li>
<li><b>Acclimate them.</b> Float the bag to match the temperature, then mix in tank water a little at a time for at least 30 minutes. The method is in <a href="{pre}article-acclimation.html">Adding new fish</a>.</li>
<li><b>No food on the first day.</b> From the second day, feed only what is eaten within 2–3 minutes.</li>
</ul>
<h2>Care in the first month</h2>
<table class="facts"><thead><tr><th>How often</th><th>What to do</th></tr></thead><tbody>
<tr><td>Every day</td><td>Check the temperature, count the fish and watch how they move, feed small amounts once or twice</td></tr>
<tr><td>Every week</td><td>Change 20–30% of the water, wipe algae off the glass, test the water</td></tr>
<tr><td>Once a month</td><td>Rinse the filter media lightly <b>in tank water</b> (tap water kills the bacteria)</td></tr>
</tbody></table>
<p>For how much and how often to change water see <a href="{pre}article-water-change.html">Water changes</a>, and for portions see <a href="{pre}article-feeding.html">Feeding</a>.</p>
<h2>Common beginner mistakes</h2>
<ul>
<li><b>Adding fish on setup day.</b> Ammonia builds up within days and the fish fall ill together.</li>
<li><b>Overfeeding.</b> Leftover food becomes pollution. Fish cope with a few days without food far better than with bad water.</li>
<li><b>Washing the filter clean under the tap.</b> It is the same as starting the cycle again.</li>
<li><b>Changing all the water at once.</b> The sudden change is more dangerous than the dirty water. Small, frequent changes are safer.</li>
<li><b>Mixing fish without checking compatibility.</b> Some combinations need different temperatures or attack each other. Check with the <a href="{pre}article-compat.html">compatibility checklist</a> first.</li>
<li><b>Buying without knowing the adult size.</b> Some fish sold at 3 cm grow past 20 cm.</li>
</ul>
<h2>Frequently asked questions</h2>
<h3>Can I add fish straight away without cycling?</h3>
<p>Moving filter media from a tank that is already running shortens the wait a great deal. Without that, it is possible to add a few hardy fish, test ammonia every day and change water as soon as it rises, but for a first tank waiting without fish is much safer.</p>
<h3>How much does it cost to start?</h3>
<p>That depends heavily on tank size and equipment grade, and purchase prices vary by shop. The monthly electricity cost, however, can be checked in the simulator as soon as you pick a tank and equipment. How it is worked out is explained in <a href="{pre}article-electricity.html">Aquarium electricity costs</a>.</p>
<h3>Would a tiny tank be better for practice?</h3>
<p>Tanks under 10 L swing in temperature and water quality within a single day. If you have the space, starting at 45 cm or more leads to fewer failures. If it has to be small, choose animals that suit it, such as cherry shrimp or a single betta.</p>
<h2>Try it in the simulator</h2>
<p>In the Sujoda simulator you can pick a tank size, filter, heater and substrate, add fish, and see in advance whether the stocking level, compatibility and temperature ranges work out. An example tank opens on your first visit; press "Build my own" and enter the setup you are planning. If equipment is missing, the health report tells you.</p>
''')

EN['article-tank-size.html'] = dict(
title='How many fish per tank size: 30 cm cube, 45 cm, 60 cm and 90 cm tanks',
desc='How many fish fit in a 20 cm cube, 30 cm cube, 45 cm, 60 cm and 90 cm aquarium, with example combinations for each size and the factors that set the limit.',
card='How many fish a 30 cm cube, 45 cm, 60 cm and 90 cm tank can hold, with example combinations for each size.',
body=lambda pre, fig: f'''
<p>"How many fish can this tank hold?" is the question asked most often at the start. The usual rule is "1 cm of fish per litre", but counting a thick-bodied goldfish and a slim neon tetra by the same length is far from reality. This guide gives realistic numbers and example combinations for common tank sizes. The numbers follow the stocking calculation of the Sujoda simulator, with substrate in place and a hang-on-back filter, and are set so that <b>the stocking level is about 80% once the fish are fully grown</b>. Right after young fish go in, the level shown is much lower.</p>
<h2>What sets the number</h2>
<ul>
<li><b>The real volume of water.</b> Take away substrate, rocks, wood and the gap under the rim, and the water is 70–80% of the volume worked out from the dimensions. A 60 cm standard tank (about 65 L) holds roughly 50 L.</li>
<li><b>Body mass.</b> Waste follows weight, not length. One 5 cm goldfish pollutes the water as much as six or seven neon tetras.</li>
<li><b>Filtration.</b> A better filter allows more fish, up to a point. With little water, quality collapses quickly however large the filter is.</li>
<li><b>Swimming room.</b> Fast swimmers such as zebra danios are stressed in a short tank even when the stocking level leaves room.</li>
<li><b>Adult size.</b> Count the size the fish will reach, not the size they are sold at.</li>
</ul>
<h2>Numbers at a glance</h2>
<table class="facts"><thead><tr><th>Tank</th><th>Volume</th><th>Example combination</th></tr></thead><tbody>
<tr><td>20 cm cube (20×20×20)</td><td>about 8 L</td><td>Around 5 cherry shrimp, or snails. Fish are not recommended.</td></tr>
<tr><td>30 cm small (30×20×25)</td><td>about 15 L</td><td>1 betta + 5 cherry shrimp</td></tr>
<tr><td>30 cm cube (30×30×30)</td><td>about 27 L</td><td>8 neon tetras + 5 cherry shrimp, or 6 guppies</td></tr>
<tr><td>45 cm (45×30×30)</td><td>about 40 L</td><td>10 neon tetras + 3 panda corydoras, or 10 guppies</td></tr>
<tr><td>60 cm standard (60×30×36)</td><td>about 65 L</td><td>15 neon tetras + 4 corydoras + 2 otocinclus</td></tr>
<tr><td>60 cm wide (60×45×45)</td><td>about 120 L</td><td>2 angelfish + 15 cardinal tetras + 5 corydoras</td></tr>
<tr><td>90 cm standard (90×45×45)</td><td>about 180 L</td><td>4 angelfish + 30 cardinal tetras + 8 corydoras (with a canister filter)</td></tr>
</tbody></table>
<p>These are recommendations with a margin, not upper limits. Heavy planting or generous filtration allows a few more; if frequent water changes are difficult, keep fewer.</p>
<h2>20 cm cube and 30 cm small tank: shrimp rather than fish</h2>
<p>A tank with around 10 L of water heats up quickly in summer, and a single heavy feeding is enough to spoil it. Animals with little waste, such as cherry shrimp and snails, suit this size best. If you want a fish, one betta in the 30 cm small tank is the realistic choice. Bettas breathe air at the surface and cope with small tanks, but they do need a heater.</p>
<h2>30 cm cube: one school of small fish</h2>
{fig('sim-size-30cube','A 30 cm cube with 8 neon tetras and cherry shrimp in the simulator')}
<p>The 30 cm cube is the most stable tank that still fits on a desk. It suits one school of fish around 3 cm long, such as neon tetras, chili rasboras or espei rasboras. <b>Eight to ten of one species</b> looks better and keeps the fish calmer than a few each of several species. Guppies breed quickly: with males and females together the tank is full within months. Keep males only, or decide in advance where the fry will go.</p>
<h2>45 cm: a good size to start with</h2>
<p>About 40 L is enough for a school of small mid-water fish together with a few corydoras on the bottom. Using the top, middle and bottom layers makes the same number of fish look less crowded. Corydoras need a group of three or more to stay out in the open and active.</p>
<h2>60 cm: the standard size with the widest choice</h2>
{fig('sim-size-60','A 60 cm standard tank with 15 neon tetras, 4 panda corydoras and 2 otocinclus in the simulator')}
<p>The 60 cm standard tank has the widest range of equipment, and its volume keeps water quality steady. Fifteen to twenty small fish plus a few bottom dwellers is the safest plan. With neon tetras alone and a hang-on-back filter the limit is around 30; stopping at 20–25 is easier to manage. Goldfish grow past 15 cm and produce a lot of waste, so two is about right for this size.</p>
<h2>60 cm wide and 90 cm: medium fish and large schools</h2>
<p>A tank 45 cm tall or more can hold tall fish such as angelfish. Adult angelfish can eat neon tetras, so pair them with the slightly larger cardinal tetra or raise them together from a young age. A 90 cm tank holds close to 150 L of water, enough to watch a school of 30 or more move together. From this size a canister filter suits better than a hang-on-back, and since the filled tank weighs over 250 kg, it needs a proper stand.</p>
<h2>When to keep fewer</h2>
<ul>
<li><b>Heavy eaters</b> such as goldfish, plecos and cichlids are present</li>
<li><b>The tank is less than two months old</b>: the filter bacteria are not yet established.</li>
<li><b>Summer</b>: warm water holds less oxygen.</li>
<li><b>Water changes happen every two weeks or less often</b></li>
<li><b>No plants</b>: plants take up nitrate and help water quality.</li>
</ul>
<h2>Signs of overstocking</h2>
<p>These signs mean there are too many fish for the tank.</p>
<ul>
<li>Nitrate is above 40 ppm less than a week after a water change.</li>
<li>Fish gasp at the surface every morning.</li>
<li>Algae spreads quickly over glass and rocks. Causes and remedies are in <a href="{pre}article-algae.html">Why algae grows</a>.</li>
<li>Fin nipping becomes frequent and illness keeps coming back.</li>
</ul>
<h2>Frequently asked questions</h2>
<h3>Is the "1 cm per litre" rule wrong?</h3>
<p>It is roughly right for slim fish of 3–4 cm, but not for thick-bodied or large fish. One 10 cm fish eats and excretes far more than five 2 cm fish. The larger the fish, the more room it needs beyond the rule.</p>
<h3>Can I keep more with a bigger filter?</h3>
<p>To a degree. A filter only turns ammonia into nitrate; it does not remove it, so nitrate still has to go out with water changes. In a tank with little water, a larger filter does not raise the number much.</p>
<h3>How many do schooling fish need?</h3>
<p>Schooling fish such as neon tetras, rasboras and danios need six or more, ideally eight to ten. In small numbers they become timid and hide, or chase and harass one another.</p>
<h2>Try it in the simulator</h2>
<p>Choose a tank size in the Sujoda simulator and add fish one at a time to see the stocking percentage now and once the fish are fully grown. When the tank cannot carry the number, it also tells you whether a different filter would solve it or whether there are simply too many. Compatibility and temperature ranges are best read together with the <a href="{pre}article-compat.html">compatibility checklist</a>.</p>
''')

EN['article-beginner-fish.html'] = dict(
title='10 easy fish for beginners, and the species to avoid',
desc='Ten fish and shrimp that suit a first aquarium, including guppies, platies, neon tetras, corydoras and cherry shrimp, with temperature, size and group size, plus species beginners should avoid.',
card='Ten good first fish with their temperature, size and group size, and the species beginners should avoid.',
body=lambda pre, fig: f'''
<p>An easy fish is not the prettiest or the cheapest one. It is a fish that <b>tolerates swings in water quality and temperature, eats prepared food readily, stays small as an adult and has a calm temperament</b>. A first tank will see mistakes such as an unfinished cycle or too much food, so it pays to start with species that can ride them out. The ten below meet that standard and are easy to find in shops.</p>
<h2>At a glance</h2>
<table class="facts"><thead><tr><th>Name</th><th>Adult size</th><th>Temperature</th><th>Minimum group</th><th>Tank</th></tr></thead><tbody>
<tr><td><a href="{pre}fish-guppy.html">Guppy</a></td><td>4–5 cm</td><td>22–28°C</td><td>3</td><td>30 cm cube or larger</td></tr>
<tr><td><a href="{pre}fish-platy.html">Platy</a></td><td>5 cm</td><td>21–27°C</td><td>3</td><td>45 cm or larger</td></tr>
<tr><td><a href="{pre}fish-zebra-danio.html">Zebra danio</a></td><td>4–5 cm</td><td>18–26°C</td><td>6</td><td>60 cm or larger</td></tr>
<tr><td><a href="{pre}fish-neon-tetra.html">Neon tetra</a></td><td>3–4 cm</td><td>22–27°C</td><td>8</td><td>30 cm cube or larger</td></tr>
<tr><td>Black neon tetra</td><td>4 cm</td><td>22–27°C</td><td>6</td><td>45 cm or larger</td></tr>
<tr><td>Harlequin rasbora</td><td>4–5 cm</td><td>22–28°C</td><td>6</td><td>45 cm or larger</td></tr>
<tr><td><a href="{pre}fish-panda-corydoras.html">Panda corydoras</a></td><td>5 cm</td><td>22–26°C</td><td>3</td><td>45 cm or larger</td></tr>
<tr><td><a href="{pre}fish-honey-gourami.html">Honey gourami</a></td><td>5 cm</td><td>22–28°C</td><td>1–2</td><td>45 cm or larger</td></tr>
<tr><td><a href="{pre}fish-betta.html">Betta</a></td><td>6–7 cm</td><td>24–29°C</td><td>1 (alone)</td><td>30 cm small tank or larger</td></tr>
<tr><td><a href="{pre}fish-cherry-shrimp.html">Cherry shrimp</a></td><td>2.5 cm</td><td>18–27°C</td><td>5</td><td>20 cm cube or larger</td></tr>
</tbody></table>
<h2>Species by species</h2>
<h3>1. Guppy</h3>
<p>The most recommended first fish: many colours and tail shapes, and very adaptable. Guppies are livebearers, so males and females together produce fry about once a month. Keep males only if you do not want to breed them. They prefer neutral to slightly alkaline water over soft acidic water.</p>
<h3>2. Platy</h3>
<p>Stockier and even hardier than the guppy. Peaceful, and it grazes a little algae. It is also a livebearer, and with its bulk a 45 cm tank suits it better than a 30 cm cube.</p>
<h3>3. Zebra danio</h3>
<p>One of the few tropical fish that tolerates low temperatures well enough to go without a heater indoors, and it shrugs off changes in water quality. It never stops swimming, though, so it needs a tank at least 60 cm long, and a lid, because it jumps.</p>
<h3>4. Neon tetra</h3>
<p>The classic small schooling fish, with a blue stripe and a red tail. Hardy once settled, but <b>sensitive to the unstable water of a new tank</b>, so add it after cycling is complete. A group of eight or more brings out the colour and keeps them in the open.</p>
<h3>5. Black neon tetra</h3>
<p>Plainer than the neon tetra but much tougher, which makes it a better first tetra. Its white and black stripes glow softly among plants.</p>
<h3>6. Harlequin rasbora</h3>
<p>Known by the black triangle on the rear of its body. Peaceful and disease resistant, and the school stays together, which is a pleasure to watch.</p>
<h3>7. Panda corydoras</h3>
<p>A small catfish that roams the bottom looking for sunken food. It is often sold as a cleaner, but leftovers are not enough: give it sinking food of its own. Use fine, rounded sand so the barbels are not worn down, and keep three or more. More in <a href="{pre}article-bottom.html">Bottom dwellers and substrate</a>.</p>
<h3>8. Honey gourami</h3>
<p>The smallest and gentlest of the gouramis. It drifts near the surface, feeling its way with thread-like pelvic fins. It prefers a tank with gentle flow.</p>
<h3>9. Betta</h3>
<p>With its fins, a single betta fills a tank. It breathes air at the surface and can live in a small tank, but <b>males must always be kept apart</b> and it needs a heater that holds 24°C or more. Strong flow damages the fins, so turn the filter output down.</p>
<h3>10. Cherry shrimp</h3>
<p>Not a fish, but the easiest animal for a small tank. It eats algae and leftovers and breeds by itself when conditions suit. It is sensitive to medication that contains copper and to sudden changes in water, and fish with large mouths will eat it. More in <a href="{pre}article-shrimp.html">Keeping shrimp</a>.</p>
<h2>Starter combinations</h2>
<ul>
<li><b>30 cm cube:</b> 8 neon tetras + 5 cherry shrimp</li>
<li><b>45 cm:</b> 6 male guppies + 3 panda corydoras</li>
<li><b>60 cm:</b> 10 harlequin rasboras + 4 panda corydoras + 2 honey gouramis</li>
<li><b>60 cm without a heater:</b> 8 zebra danios + 10 cherry shrimp</li>
</ul>
<p>The numbers for each tank size are explained further in <a href="{pre}article-tank-size.html">How many fish per tank size</a>.</p>
<h2>Species beginners should avoid</h2>
<table class="facts"><thead><tr><th>Species</th><th>Why</th></tr></thead><tbody>
<tr><td>Goldfish</td><td>Hardy, but it grows past 15 cm and produces a lot of waste. It needs a tank of 60 cm or more and strong filtration, not a bowl.</td></tr>
<tr><td>Angelfish</td><td>Needs a tank at least 45 cm tall and eats small fish once grown.</td></tr>
<tr><td>Otocinclus</td><td>It eats almost nothing but algae and starves easily in a new tank. Add it after the tank has matured for a few months.</td></tr>
<tr><td>Common pleco</td><td>Sold at 5 cm, it grows past 30 cm.</td></tr>
<tr><td>Discus, ram cichlid</td><td>Need warm, very clean, soft water held steady.</td></tr>
<tr><td>Tiger barb</td><td>Nips fins, so it is hard to keep with guppies, bettas or angelfish.</td></tr>
</tbody></table>
<h2>Choosing healthy fish</h2>
<ul>
<li>Pick fish that hold their fins open and swim actively with the group.</li>
<li>Look for white spots, cottony tufts or red sores. If any fish in the tank is ill, do not buy from that tank.</li>
<li>Avoid fish with a sunken belly, or ones hanging still at the surface or the bottom.</li>
<li>Fish that have been in the shop for a few days are safer. Ask when they arrived.</li>
</ul>
<p>Early symptoms are shown with pictures in the <a href="{pre}article-disease.html">fish disease guide</a>.</p>
<h2>Frequently asked questions</h2>
<h3>Can guppies and neon tetras live together?</h3>
<p>Yes: their temperature ranges overlap and they leave each other alone. Guppies prefer neutral to slightly alkaline water and neon tetras slightly acidic water, so a neutral pH around 7 is the safe middle.</p>
<h3>Can I keep just one fish?</h3>
<p>A betta is better alone. Tetras, rasboras, danios and corydoras live in groups; kept singly or in pairs they are stressed, hide, and live shorter lives.</p>
<h3>Which fish can live without a heater?</h3>
<p>If the room never drops below 18°C in winter, zebra danios, white clouds, cherry shrimp, goldfish and native coldwater fish can go without. Temperature guidelines are in <a href="{pre}article-temperature.html">Aquarium temperature</a>.</p>
<h2>Try it in the simulator</h2>
<p>The Sujoda simulator holds more than 190 animals, including the ten here. Add the fish you want and it shows at once whether their temperature and pH ranges overlap, whether any will attack or eat another, and whether there are too many for the tank. Photos and care notes for each species are in the <a href="{pre}guide.html">species and plant guide</a>.</p>
''')

EN['article-cloudy-water.html'] = dict(
title='Cloudy aquarium water: causes and fixes for white, green and yellow water',
desc='Why aquarium water turns milky white, green or yellow-brown, how to tell the causes apart by colour, what to do about each, and what not to do.',
card='Why aquarium water turns white, green or yellow, told apart by colour, with the fix for each.',
body=lambda pre, fig: f'''
<p>When clear water turns cloudy overnight, the instinct is to change all of it or scrub the filter. That often makes things worse. The cause can usually be told from the <b>colour</b>, and each cause needs a different response. Start by checking which colour the cloudiness is.</p>
<h2>Finding the cause by colour</h2>
<table class="facts"><thead><tr><th>Colour</th><th>Usual cause</th><th>Risk</th><th>Response</th></tr></thead><tbody>
<tr><td>Milky white</td><td>Bacterial bloom</td><td>Usually low</td><td>Feed less and wait</td></tr>
<tr><td>Muddy right after setup</td><td>Substrate dust</td><td>Low</td><td>Run the filter for a day or two</td></tr>
<tr><td>Green</td><td>Free-floating algae</td><td>Low</td><td>Less light, blackout</td></tr>
<tr><td>Yellow or brown, but clear</td><td>Tannins from wood</td><td>None</td><td>Water changes, activated carbon</td></tr>
<tr><td>Grey, cloudy and smelly</td><td>Overfeeding, something rotting</td><td>High</td><td>Remove the cause, then a partial water change</td></tr>
</tbody></table>
<h2>Milky white water: bacterial bloom</h2>
<p>The water looks as if a drop of milk had been stirred in. Bacteria that live free in the water have multiplied suddenly. It happens:</p>
<ul>
<li><b>In a tank set up 1–3 weeks ago.</b> Free-floating bacteria bloom before the filter bacteria are established. It is part of cycling and usually clears by itself within a few days to two weeks.</li>
<li><b>After filter media was washed in tap water or replaced all at once.</b> The filter bacteria were reduced and a small cycle has started again.</li>
<li><b>After many fish were added at once or after heavy feeding.</b> Nutrients rose suddenly.</li>
</ul>
<p><b>What to do:</b> cut feeding to half or less and leave the filter running untouched. If fish are in the tank, test ammonia and nitrite and change 20–30% of the water whenever they show. The bloom itself does little harm to fish, but it signals unstable filtration, so the ammonia reading is what matters. The process is explained in <a href="{pre}article-cycle.html">Cycling a new tank</a>.</p>
<h2>Muddy water right after setup: substrate dust</h2>
<p>Cloudiness the moment the tank is filled is fine powder from the substrate. Rinsing sand and gravel until the water runs clear reduces it. Aqua soil breaks down if rinsed, so lay it as it is and pour the water slowly over a plate. With the filter running, the dust settles or is caught within a day or two. Fine filter floss at the intake speeds it up.</p>
<h2>Green water</h2>
<p>This is not algae on the glass: the water itself turns green like tea. Microscopic floating algae have bloomed, and the cause is <b>too much light and too many nutrients</b>.</p>
<ul>
<li>A tank by a window in direct sunlight</li>
<li>A light left on for 10 hours or more a day</li>
<li>Overstocking or overfeeding, with high nitrate and phosphate</li>
</ul>
<p><b>What to do:</b> water changes alone bring the green back within days. The surest method is a <b>blackout</b>: cover the tank completely with a blanket or black plastic for 3–4 days. Feed nothing or very little meanwhile, then change 30–50% of the water. If it keeps returning, a UV sterilizer removes floating algae continuously. The lasting fix is to cut the light to 6–8 hours and block sunlight. See <a href="{pre}article-lighting.html">Aquarium lighting</a> for setting the hours, and <a href="{pre}article-algae.html">Why algae grows</a> for algae on glass and rocks.</p>
<h2>Yellow or brown water: tannins from wood</h2>
<p>Water the colour of tea that is clear rather than cloudy is stained by tannins from driftwood or leaves. It is harmless, and for species that like soft acidic water, such as neon tetras and bettas, it is close to nature. If you dislike the look:</p>
<ul>
<li>Soak the wood for several days, or boil it, before it goes in.</li>
<li>Put activated carbon in the filter and replace it after about a month, when it stops adsorbing.</li>
<li>The colour fades with each water change, and the wood releases less after a few months.</li>
</ul>
<h2>Grey, cloudy water that smells</h2>
<p>Cloudy water with a fishy or rotten smell is the case to act on fastest. Something is decaying in the tank.</p>
<ul>
<li>Look behind wood and inside the filter for a dead fish or snail.</li>
<li>Siphon out leftover food and debris from the bottom.</li>
<li>Change 30–50% of the water, test ammonia the next day and change again if it shows.</li>
<li>Stop feeding for a few days, or feed a third of the usual amount.</li>
</ul>
<h2>A film on the surface</h2>
<p>If the water is clear but a thin film floats on top, it is oil from food together with bacteria. It forms most easily on a still surface. Pointing the filter outlet toward the surface to ripple it removes most of it, and laying a paper towel on the surface and lifting it off clears it at once.</p>
<h2>What not to do</h2>
<ul>
<li><b>Change all the water at once.</b> The sudden shift in temperature and chemistry shocks the fish, and the bloom returns within days.</li>
<li><b>Wash the whole filter.</b> The filter bacteria are lost and the cloudiness lasts longer. Rinse media lightly in water taken from the tank.</li>
<li><b>Add a clarifier without knowing the cause.</b> Flocculants work on dust but do nothing about the cause of bacteria or green water.</li>
<li><b>Keep feeding as usual.</b> Most cloudy water improves simply by feeding less.</li>
</ul>
<h2>Habits that prevent it</h2>
<ul>
<li>Feed only what is eaten within 2–3 minutes. See <a href="{pre}article-feeding.html">Feeding</a>.</li>
<li>Change 20–30% of the water every week. See <a href="{pre}article-water-change.html">Water changes</a>.</li>
<li>Never wash or replace all the filter media at once; do half at a time.</li>
<li>Add new fish in several batches.</li>
<li>Keep the light on a timer, 6–8 hours a day.</li>
</ul>
<h2>Frequently asked questions</h2>
<h3>How long does a bacterial bloom last?</h3>
<p>In a new tank it usually clears by itself in three days to two weeks. If nothing has changed after two weeks, look again at feeding, the number of fish and the size of the filter.</p>
<h3>Can I add fish while the water is cloudy?</h3>
<p>If it is substrate dust right after setup, add them once it settles. If it is a bacterial bloom, the tank is still cycling: wait until the water clears and ammonia and nitrite both read 0.</p>
<h3>The water turned cloudy after a water change.</h3>
<p>That is common when the substrate was stirred hard, too much water was changed at once, or the filter was cleaned on the same day. Keep water changes and filter cleaning at least a week apart.</p>
<h2>Try it in the simulator</h2>
<p>In the Sujoda simulator you can run time forward and watch how ammonia, nitrate and algae respond to feeding, stocking and the filter. Enter the same setup as your tank, run a few days, and the health report shows whether filtration is short or the tank is overstocked.</p>
''')

EN['article-lighting.html'] = dict(
title='Aquarium lighting: how many hours a day, and how to choose a light',
desc='How many hours a day to run an aquarium light, how bright it should be for different plants, colour temperature, using a timer, and how to adjust the light when algae appears.',
card='How many hours to run an aquarium light, the brightness and colour temperature plants need, and what to change when algae appears.',
body=lambda pre, fig: f'''
<p>An aquarium light does more than make the fish look good. It is the only energy source for plants, it is the clock that tells fish day from night, and too much of it causes algae. The short answer: most tanks do best with the light on <b>6–8 hours a day, at the same time every day</b>. This guide explains why, and how to adjust for your setup.</p>
<h2>How many hours a day</h2>
<table class="facts"><thead><tr><th>Setup</th><th>Recommended</th><th>Notes</th></tr></thead><tbody>
<tr><td>No plants</td><td>6–8 hours</td><td>Match the hours you are there to watch. Shorter is fine.</td></tr>
<tr><td>Shade plants (anubias, java fern, moss)</td><td>6–7 hours</td><td>Strong or long light puts algae on the leaves.</td></tr>
<tr><td>Ordinary plants, no CO₂</td><td>7–8 hours</td><td>The most common setting.</td></tr>
<tr><td>High light with CO₂</td><td>about 8 hours</td><td>Switch CO₂ on an hour before the light and off an hour before.</td></tr>
<tr><td>New tank (first month)</td><td>5–6 hours</td><td>Until the plants settle, algae grows first.</td></tr>
</tbody></table>
<p>Leaving the light on for more than 10 hours does not make plants grow better. The CO₂ and nutrients plants can use are limited, and the light left over goes to algae.</p>
<h2>Why a timer matters</h2>
<p>With lighting, <b>regularity</b> counts for more than brightness. Switching by hand easily gives 5 hours one day and 14 the next, and that irregularity drives algae and stresses fish. An inexpensive plug-in timer solves it. Set it for hours when someone is home, for example 2 pm to 10 pm.</p>
<p>Turning the room light on before the tank light, and off after it, keeps fish from being startled into jumping. If the light has a ramp-up function, use it.</p>
<h2>Brightness: match it to the plants</h2>
<p>The brightness needed depends on the plants. As a rough guide, divide the luminous flux on the box (lumens, lm) by the tank volume in litres.</p>
<table class="facts"><thead><tr><th>Level</th><th>Lumens per litre</th><th>Plants it supports</th></tr></thead><tbody>
<tr><td>Low</td><td>10–20 lm/L</td><td>Anubias, java fern, moss, cryptocoryne, hornwort</td></tr>
<tr><td>Medium</td><td>20–40 lm/L</td><td>Most stem plants, vallisneria, Amazon sword</td></tr>
<tr><td>High</td><td>40 lm/L or more</td><td>Carpeting plants (HC Cuba, hairgrass), red plants. CO₂ is practically required.</td></tr>
</tbody></table>
<p>The deeper the tank, the less light reaches the bottom from the same lamp. For a carpet in a tank 45 cm tall or more, go one step brighter. The light each plant needs is listed in <a href="{pre}article-plants-beginner.html">Easy plants</a> and in the <a href="{pre}guide.html">guide</a>.</p>
<h2>Colour temperature: around 6,500 K is a safe choice</h2>
<p>Colour temperature (K, kelvin) describes the tint of the light: lower is yellower, higher is bluer. For planted tanks, <b>6,000–7,000 K</b>, close to midday sun, is the safe choice and shows fish in natural colour. Above 8,000 K the water looks crisp and clean but reds are muted. RGB lights with red and blue LEDs make fish and plant colours vivid. Plant growth itself depends far more on brightness and hours than on colour temperature.</p>
<h2>Types of light</h2>
<ul>
<li><b>Rim-mounted LED bar:</b> sits across the top of the tank and is the most common type. Inexpensive and easy to fit; choose one that matches the tank length.</li>
<li><b>Clip-on LED:</b> for small tanks of 20–30 cm.</li>
<li><b>Pendant light:</b> hangs well above the surface and lights a wide area. Suits open-top tanks.</li>
<li><b>Submersible LED:</b> an accent light for viewing; too weak to grow plants.</li>
</ul>
<h2>Light and algae</h2>
<p>When algae suddenly increases, suspect the light first. Adjust in this order.</p>
<ol>
<li><b>Cut the lighting period by an hour.</b> Watch for two weeks and cut another hour if nothing changes. Do not go below 6 hours.</li>
<li><b>Check for sunlight.</b> For a tank by a window, shorter lamp hours achieve nothing. Draw the curtain or put a background on the side of the tank.</li>
<li><b>Raise the light or dim it.</b> With a dimmable light, try about 70%.</li>
<li><b>Add floating plants.</b> They shade the tank and take up nutrients.</li>
</ol>
<p>If algae keeps growing with less light, nutrients are in excess. See <a href="{pre}article-algae.html">Why algae grows</a> for each cause, and <a href="{pre}article-cloudy-water.html">Cloudy aquarium water</a> if the water itself has turned green.</p>
<h2>Fish need the night</h2>
<p>Fish sleep too. They have no eyelids, but at night they stop moving and rest among plants or on the bottom. With the light on around the clock they cannot rest: colours fade and they fall ill more easily. Switch the light off completely at night and leave the room dark. Blue night lights are for viewing, not something fish need. Nocturnal species such as corydoras and plecos feed well when food goes in after lights-out.</p>
<h2>Electricity</h2>
<p>LED lights are among the lowest consumers in a tank. A 20 W light running 8 hours a day uses about 4.8 kWh a month. Most of an aquarium's electricity goes to the heater. How to work it out is in <a href="{pre}article-electricity.html">Aquarium electricity costs</a>.</p>
<h2>Frequently asked questions</h2>
<h3>What should I do with the light when I am away for a few days?</h3>
<p>With a timer, leave it as it is. Without one, off is safer than on. Plants cope with a few dark days, but a light left on for days brings a lot of algae.</p>
<h3>Can I split the lighting period (4 hours in the morning, 4 in the evening)?</h3>
<p>Yes. Many keepers report that a break of 3–4 hours in the middle lets CO₂ build up again and helps against algae. It also suits people who want to watch the tank in the morning and the evening.</p>
<h3>Do I need a light with no plants?</h3>
<p>For fish, the natural brightness of the room is enough to tell day from night, so it is not essential. A light does show their colours properly and makes it easier to check on them.</p>
<h2>Try it in the simulator</h2>
<p>In the Sujoda simulator you can change the type and number of lights, the brightness and the hours, and see in advance whether the plants get enough light and how fast algae grows. The light button under the tank sets the on and off times, and the health report tells you when the light and the plants do not match.</p>
''')

from add1 import T

def FAQ(items):
    return '<h2>Frequently asked questions</h2>\n' + '\n'.join(f'<h3>{q}</h3>\n<p>{a}</p>' for q, a in items)

EN = {}

EN['article-cycle.html'] = f'''
<h2>How the readings move at each stage</h2>
<p>If you test every day or two while cycling, you will see the three readings rise and fall one after another. The table shows the typical pattern; the actual timing depends on temperature, filter capacity and how much ammonia source you add.</p>
{T(['Stage','Ammonia','Nitrite','Nitrate','What it means'],[
['Early','Rising','Near 0','Near 0','Waste is breaking down, but there are few bacteria to process ammonia yet'],
['Middle','Starting to fall','Rising','Starting to appear','Bacteria that turn ammonia into nitrite have settled in'],
['Late','Near 0','Starting to fall','Rising','Bacteria that turn nitrite into nitrate are multiplying'],
['Done','Stays near 0','Stays near 0','Slowly building up','The cycle is running. From now on, manage nitrate with water changes'],
])}
<p>Nitrite often stays high for longer than you expect in the middle stage. Doing large water changes over and over out of impatience also removes the food the bacteria need, which can make the process take longer. In a fishless cycle, waiting is the default even when the numbers are high.</p>

<h2>Fishless or with fish?</h2>
<p>There are two main ways to cycle a tank. A <b>fishless cycle</b> grows bacteria with fish food or a bottled ammonia source before any livestock goes in. No animals suffer, and you can wait calmly even when readings are high. A <b>fish-in cycle</b> starts with a few hardy fish and waits for the bacteria to grow around them. In that case you need to test daily while ammonia and nitrite rise, do small water changes when they get high, and feed far less than usual. If this is your first tank, a fishless cycle carries less risk.</p>

<h2>Choosing test kits and testing well</h2>
<ul>
<li><b>Liquid kits vs strips</b>: Paper strips are quick and easy, but the colors are hard to read and the error is larger. When you need to follow changes, as you do while cycling, liquid kits are more reliable.</li>
<li><b>Time of day</b>: Ammonia can rise briefly right after feeding, so test at roughly the same time each day to compare trends.</li>
<li><b>Keep a log</b>: Writing down the date and the three readings shows at a glance which stage you are in. After cycling, testing nitrate about once a week helps you set your water change schedule.</li>
<li><b>Expiry dates</b>: Reagents lose accuracy over time after opening. If a result looks strange, check the expiry date first.</li>
</ul>

<h2>Ways to help the cycle along</h2>
<ul>
<li><b>Borrow media from an established tank</b>: Moving some sponge or filter media from a stable tank brings bacteria with it and can shorten cycling a lot. Keep in mind that diseases or snails from that tank can come along too.</li>
<li><b>Warmth and oxygen</b>: Filter bacteria are most active in warm, well-oxygenated water. Keep the temperature from running low within your livestock&#39;s range, and leave the filter and air pump running.</li>
<li><b>Don&#39;t let pH drop too low</b>: In very low pH water, bacterial activity slows and the cycle can look stalled. If progress is unusually slow in a tank with soil substrate, test pH as well.</li>
<li><b>Careful with chemicals</b>: Medications or strong water conditioners added during cycling can harm bacteria that have only just started to grow.</li>
</ul>

{FAQ([
('The water turned milky white during cycling.','In a new tank, bacteria floating in the water often multiply suddenly and turn it cloudy. It usually clears on its own within a few days to a couple of weeks, so feed less and wait. Repeated big water changes or rinsing the media during this time can make it last longer.'),
('If I add bottled bacteria, can I add fish right away?','Some products can help, but adding them does not finish the cycle instantly. Even with bottled bacteria, confirm by testing that ammonia and nitrite stay near 0 before adding a few fish.'),
('Once cycling is done, can I stop testing?','Test again after adding a lot of livestock, after cleaning the filter, or when fish suddenly act strangely. A cycle that is established can still wobble temporarily after a big change.'),
])}
'''

EN['article-compat.html'] = f'''
<h2>Common clashes</h2>
<p>Compatibility problems tend to repeat in a few familiar patterns. The table lists combinations beginners often run into and why. Individual temperament and tank size can make exceptions, but these are safer to avoid when planning.</p>
{T(['Combination','Likely problem','Why'],[
['Long-finned fish (guppies, bettas) + fin nippers such as tiger barbs','Damaged fins, stress','Some active barbs tend to nip long, flowing fins'],
['Angelfish + small tetras such as neons','Small fish disappear one by one','Grown angelfish treat fish that fit in their mouth as food'],
['Goldfish + tropical fish','One side declines, water quality suffers','Different temperature ranges, and goldfish produce a lot of waste'],
['Two or more male bettas','Serious fighting','Males are strongly territorial toward each other'],
['Shrimp + big-mouthed fish','Shrimp numbers drop, especially babies','The fish see shrimp as food'],
['Many bottom dwellers of the same kind','Fights over hiding spots, weaker fish shrink back','Floor space and caves are limited'],
])}

<h2>Tank size and stocking</h2>
<p>How many fish a tank can hold is hard to boil down to one formula. <b>Adult size</b>, how much a fish eats and excretes for its size, how far it swims, filter capacity and the amount of plants all play a part. A stocky goldfish and a slim rasbora of the same length put very different loads on the water. Start with fewer fish than planned and add more as you see the water stay stable. Schooling species need proper numbers, so keeping a few species in real schools usually looks better and is easier on the fish than keeping many species in twos and threes.</p>

<h2>Order of introduction matters</h2>
<ul>
<li><b>Peaceful species first</b>: If a territorial species goes in first, it can claim the whole tank and harass newcomers. Letting peaceful fish settle first and adding territorial ones later reduces clashes.</li>
<li><b>Rearrange the decor</b>: Moving a rock or a piece of driftwood a little when new fish arrive can reset established territories and cut down on fighting.</li>
<li><b>Add fish with the lights off</b>: Existing fish pay less attention in the dark, so the first few hours tend to go more quietly.</li>
</ul>

<h2>What to watch in the first few days</h2>
<p>Right after adding fish, some brief chasing while they explore each other is normal. The problem is when it continues. If one fish&#39;s fins get torn, one keeps hiding in a corner or near the surface, or one species takes all the food at feeding time, rethink the combination. If more hiding spots and sight-blocking plants don&#39;t help, moving one side to another tank is better for both in the end.</p>

<h2>Groups with similar water preferences</h2>
<p>When planning your first community tank, choosing within a group that likes similar water makes failure less likely. The groups below are rough, and species within a group still differ.</p>
{T(['Group','Typical livestock','Water'],[
['South American soft water','Tetras, corydoras, apistogramma','Soft, slightly acidic water. Pairs well with soil and driftwood'],
['Southeast Asian soft water','Rasboras, gouramis, bettas','Slightly acidic to neutral. Prefers gentle flow'],
['African lake cichlids','Malawi and Tanganyika cichlids','Hard, slightly alkaline water. Suits coral sand and limestone'],
['Coldwater and native fish','Goldfish, medaka, native river fish','Tolerate low temperatures. Ranges differ from tropical fish'],
])}

{FAQ([
('If the fish shared a tank at the store, can I keep them together?','Store tanks are temporary and the fish are often still small. Judge again by their adult size and temperament.'),
('If a big fish grows up with small ones, will it leave them alone?','Growing up together sometimes reduces aggression, but anything that fits in its mouth can become food at any time. If their adult sizes differ a lot, it is safer not to keep them together.'),
('Can I keep just two or three of a schooling species?','Schooling fish kept in small numbers become nervous, hide, or turn snappy and chase other species. Even if you keep fewer species, keep at least six of each schooling species.'),
])}
'''

EN['article-bottom.html'] = f'''
<h2>Substrate depth and slope</h2>
<p>Substrate is usually laid thin at the front and thicker at the back. Planting soil goes deeper at the back and shallower at the front so roots have room to grow. Sand should be deep enough for bottom dwellers to dig into, but very fine sand laid very deep and never disturbed can develop an oxygen-free layer underneath where smelly gas collects. If your sand bed is deep, stir the surface lightly during water changes, or let small burrowing snails do that job for you.</p>

<h2>Cleaning the bottom</h2>
<ul>
<li><b>Sand</b>: Hold the siphon just above the sand so it lifts only the debris. If sand starts coming up, pinch the hose to slow the flow and the heavier sand drops back.</li>
<li><b>Soil</b>: Pushing the siphon in deep breaks the granules and clouds the water. Just skim the surface.</li>
<li><b>Gravel</b>: Debris collects between the stones, so push the siphon in deeper and clean section by section. Cleaning part of the bottom each time rather than all of it at once loses fewer bacteria.</li>
<li><b>Under hiding spots</b>: Caves and driftwood collect leftover food. Lift them now and then to clean underneath, slowly so the bottom dwellers aren&#39;t startled.</li>
</ul>

<h2>Hiding spots by species</h2>
{T(['Livestock','Preferred hiding spots','Placement tips'],[
['Corydoras','Shade under plants, gaps under driftwood','They rest as a group, so one or two wide shady areas work well'],
['Bristlenose and other plecos','Caves with a single entrance, driftwood','One cave per fish, with entrances facing different ways'],
['Loaches and kuhli loaches','Sand, gaps between rocks, narrow tubes','Cover filter intakes with a sponge so they can&#39;t slip in'],
['Shrimp','Moss, dense plants, rock crevices','Need several hiding spots right after molting'],
['Axolotls','Wide caves, shade','Avoid small gravel they could swallow, keep a wide open floor'],
])}

<h2>Group size and floor space</h2>
<p>Schooling bottom dwellers such as corydoras behave more naturally in a group. Keeping at least six of the same species is generally recommended. Bottom dwellers use <b>floor area</b> more than height, so a tank with a wide footprint can hold more of them than a tall tank of the same volume. Don&#39;t cover the whole bottom with decor; leave open floor where they can swim and forage.</p>

<h2>Example: bottom dwellers in a 60 cm tank</h2>
<p>Take a 60 cm tank with a school of corydoras and one bristlenose. Lay fine sand about 3 cm deep at the front and 5 cm at the back, and leave the front half as open sand so the corydoras can forage together. In one back corner, lean a piece of driftwood at an angle to create shade, and put a cave for the bristlenose underneath. Point the cave entrance away from the planted shade where the corydoras usually rest. Raise the filter intake a little off the bottom so it doesn&#39;t suck up sand, and aim the outflow so a gentle current sweeps the whole floor and debris doesn&#39;t pile up in one spot. Drop sinking tablets in two places: on the open sand and near the cave.</p>

{FAQ([
('My corydoras&#39; barbels are getting shorter.','This often happens when the bottom is rough or debris builds up and bacteria multiply. Clean the substrate and change water more often, and if the gravel is sharp, consider switching to fine sand.'),
('I never see my bristlenose during the day.','Bristlenose plecos usually hide by day and come out after dark, so this is often normal. Shine a dim flashlight after lights-out, or drop food in just before lights-off and watch them eat.'),
('Can I change the substrate later?','Yes, but a lot of filter bacteria live in the substrate, so replacing it all at once can upset the water. Change it a section at a time over several weeks and test more often in the meantime.'),
])}
'''

EN['article-filter.html'] = f'''
<h2>Order of filter media</h2>
<p>Water flows through a filter in a fixed direction, so the order of the media affects how well it works. From the inlet side, the usual order is <b>mechanical → biological → (if needed) chemical</b>.</p>
{T(['Stage','Example media','What it does'],[
['Mechanical','Sponges, coarse and fine filter floss','Catches visible debris so the media behind it doesn&#39;t clog'],
['Biological','Ceramic rings, porous balls','Bacteria living on the surface break down ammonia and nitrite'],
['Chemical','Activated carbon, etc.','Used temporarily to remove medication or improve smell and color'],
])}
<p>When the sponge in front catches debris first, the biological media stays clear and lasts longer. Activated carbon loses its absorbing power over time, so many keepers use it only when needed rather than all the time.</p>

<h2>How often and how to clean</h2>
<ul>
<li><b>Sponges and floss</b>: When flow drops noticeably, squeeze them out in tank water you have removed. Replace thin consumables like filter floss when they get dirty.</li>
<li><b>Biological media</b>: Leave it alone most of the time. Only when it is heavily clogged, swish it gently in tank water.</li>
<li><b>Impeller and hoses</b>: Debris on the motor&#39;s impeller and inside the hoses cuts flow. Taking them out every few months and brushing them clean reduces noise and flow loss.</li>
<li><b>Don&#39;t do it all at once</b>: Cleaning the filter, doing a big water change and deep-cleaning the substrate on the same day removes a lot of bacteria at once. Spread them over different days.</li>
</ul>

<h2>When the current is too strong</h2>
<p>A generous turnover can make the current too strong. Long-finned bettas and guppies and slow swimmers tire out in a strong current and stay in one corner. Rather than cutting the flow, <b>spread it out</b>: use a spray bar to diffuse the outflow, aim the outlet at the glass to soften the current, and use driftwood and plants to create calm spots. Species that like current, such as river loaches, will often hang out near the outlet.</p>

<h2>Examples by tank size</h2>
{T(['Tank size','Common setup','Notes'],[
['Small, under 30 L','Sponge filter or small hang-on-back','Sponge filters are safest for shrimp and fry'],
['45–60 L','Hang-on-back or small canister','A canister keeps a planted tank looking clean inside'],
['90 L and up','One or two canisters, plus a backup sponge','Splitting filtration across two units helps if one fails'],
['Turtle tank','A canister one or two sizes larger','Turtles produce a lot of waste, so give plenty of mechanical capacity'],
])}

<h2>Things to check when installing</h2>
<ul>
<li><b>Protect the intake</b>: If you keep shrimp, fry or small fish, fit a sponge over the intake. Rinse it now and then, since a clogged sponge reduces flow.</li>
<li><b>Surface film</b>: An oily film on the surface reduces gas exchange. Ripple the surface with the outflow or use a surface skimmer to reduce it.</li>
<li><b>Leak check</b>: On the first day a canister runs, put dry paper towels under the hose connections and the unit and check after a few hours that they are still dry. Do the same after reassembling it following a clean.</li>
<li><b>Noise</b>: A new filter can be noisy because of trapped air. Tilting or gently shaking the unit to let the air out usually quiets it.</li>
</ul>

{FAQ([
('Can I restart a canister filter after a power cut?','After a short outage it is usually fine to switch it straight back on. If it was off for several hours, the stagnant water inside can lose oxygen and come out smelly, so catch and discard the first water it pushes out, or open the filter and check it before restarting.'),
('Can I turn the filter off at night?','Filter bacteria get their oxygen from flowing water. Even if the noise bothers you, the filter should run 24 hours a day.'),
('Is a bigger filter always better?','Extra capacity is good, but too much current tires fish out. Keep turnover within the usual range and add headroom with more media instead.'),
])}
'''

EN['article-water-change.html'] = f'''
<h2>Tools for water changes</h2>
{T(['Tool','Use'],[
['Siphon (gravel vacuum)','Removes water together with debris from the bottom. Choose a width that suits your tank'],
['Aquarium-only bucket','A bucket that has never touched detergent. Also used to bring new water to temperature'],
['Dechlorinator','Removes chlorine and chloramine from tap water'],
['Thermometer','Checks the temperature difference between new and tank water'],
['Scraper or sponge','Wipe algae off the glass before the change so it goes out with the water'],
])}
<p>Don&#39;t share buckets or sponges with the kitchen. Even a trace of detergent can harm fish and shrimp.</p>

<h2>Water changes in different situations</h2>
<ul>
<li><b>While cycling</b>: In a fishless cycle you don&#39;t need big water changes. In a fish-in cycle, do small changes to bring ammonia and nitrite down when they are high.</li>
<li><b>When algae increases</b>: Temporarily change more water or change it more often to lower nutrients, and shorten the lighting period too.</li>
<li><b>During treatment</b>: While using medication, follow the product&#39;s instructions on water changes first. Changing water dilutes the medicine.</li>
<li><b>Before a trip</b>: A normal water change a day or two before leaving gives the tank some margin while you are away. Avoid a big clean on the day you leave, as it can upset the water.</li>
</ul>

<h2>Using nitrate to set the schedule</h2>
<p>Nitrate is much less toxic than ammonia or nitrite, but if it keeps building up it affects fish health, color and plant growth and feeds algae. Many keepers aim to keep nitrate below roughly 20–40 mg/L. Test nitrate just before a water change: if it is above your target, change more water or change it more often; if it is always low, your current schedule is enough. Tanks with sensitive animals such as shrimp do better with lower levels.</p>

<h2>Topping off is not a water change</h2>
<p>When tank water evaporates, only the water leaves and the dissolved minerals stay behind. If you only top up what has evaporated, the water gradually becomes more concentrated and hardness rises. Replacing evaporated water and removing old water to add new are two separate jobs. In summer, when evaporation is high, top off more often but keep up your regular water changes as well.</p>

<h2>Example routine for a 60 cm tank</h2>
<p>For a 60 cm tank holding about 50 L of actual water and a 30% change: the night before, fill two buckets with tap water. On the day, add dechlorinator and match the temperature to the tank with a thermometer. Switch off the heater and filter, scrape algae off the glass, then siphon the bottom while removing about 15 L. Pour the new water in slowly over a plate, and when the tank is full, switch the filter and heater back on. Once you are used to it, this takes 20–30 minutes. Doing it on the same day in the same order means fewer forgotten steps, and together with a water test log it makes changes in the tank easy to spot.</p>

{FAQ([
('Can I add tap water straight in?','Tap water that hasn&#39;t been dechlorinated harms filter bacteria and fish gills. Make a habit of using dechlorinator or water that has stood ready, even for small amounts.'),
('Can I use purified or bottled water?','Some purification methods produce water with almost no minerals, and bottled water varies by brand. Using only that kind of water can shift hardness and pH a lot, so mix it with tap water or test hardness as you go.'),
('My fish acted strangely after a water change.','The new water was probably quite different from the tank water in temperature or chemistry. Next time, change less and match the temperature more closely. If gasping or rubbing against objects continues, test the water.'),
])}
'''

EN['article-algae.html'] = f'''
<h2>Why new tanks get so much algae</h2>
<p>A freshly set-up tank stacks up the conditions algae love. New soil releases a lot of nutrients, plants haven&#39;t rooted yet and can&#39;t use them, and filter bacteria are still settling in, so water quality swings. That is why a brown film (diatoms) on the glass and substrate in the first few weeks is so common. Keeping the photoperiod short, planting plenty of fast growers and changing water a little more often usually lets it fade as the tank stabilizes.</p>

<h2>Algae eaters compared</h2>
{T(['Livestock','Eats well','Watch out for'],[
['Otocinclus','Brown film on glass and leaves, soft algae','Keep in a group in a stable, cycled tank. Supplement food if algae runs short'],
['Bristlenose pleco','Film on glass and driftwood, algae on hard surfaces','Grows fairly large and produces a lot of waste. Rasps on driftwood'],
['Cherry shrimp','Biofilm, some soft hair algae','Can&#39;t clear large clumps of algae'],
['Amano shrimp','Thread and hair algae','Bigger and hungrier than cherry shrimp, can compete for food'],
['Nerite snail','Green spot algae on glass and rocks','Won&#39;t hatch in freshwater, but leaves hard white eggs on surfaces'],
])}
<p>Whatever you add, algae grows back if the cause is still there. Think of these animals as a way to tidy up the remaining algae after you have balanced light, nutrients and plants.</p>

<h2>A blue-green slimy film isn&#39;t algae</h2>
<p>If a blue-green or dark green slimy film covers the substrate or plants and smells fishy, it is probably cyanobacteria, often called blue-green algae. Despite the name it is closer to bacteria, and it spreads in corners with poor flow and on substrate rich in organic waste. It peels off easily by hand but soon comes back, so after removing it, clean the substrate and change more water, and redirect the outflow to reduce dead spots.</p>

<h2>Black beard algae</h2>
<p>If short, dark black or gray tufts cling to driftwood edges, leaf tips or the filter outlet and won&#39;t rub off, it is probably what is commonly called black beard algae. It doesn&#39;t come off easily by hand and most algae eaters ignore it, which makes it one of the tougher kinds. It is known to appear when CO₂ levels swing a lot during the day or when there is a lot of organic matter in the water. Trim affected leaves, and take out driftwood and rocks to scrub them with a brush. To keep it from coming back, keep CO₂ steady and reduce organic waste with water changes and substrate cleaning.</p>

<h2>Order of attack</h2>
<ul>
<li>Wipe or pull off visible algae first and remove it with that day&#39;s water change.</li>
<li>Check how long and how bright the light is, and cut it by an hour or two if it is long.</li>
<li>Review feeding and fertilizer to reduce the nutrients going in.</li>
<li>Add fast-growing or floating plants to compete for nutrients.</li>
<li>Watch for one or two weeks and compare how fast the algae returns, then add algae eaters if needed.</li>
</ul>
<p>If you change several things at once, it is hard to tell what worked. Changing one thing at a time and watching is faster in the end.</p>

{FAQ([
('Can I use an algae remover?','It can reduce algae in the short term, but if the cause isn&#39;t fixed it grows back. Some products can harm shrimp or certain plants, so check the ingredients and instructions, and we recommend fixing the light and nutrient balance first.'),
('Will keeping the tank dark for a few days get rid of algae?','A blackout of a few days is sometimes used when the whole tank turns green. Plants weaken too, though, and if the cause remains, the algae returns when the light comes back on. After a blackout, restart with a short photoperiod.'),
('Is any algae at all a bad sign?','A little algae is a natural state and is food for animals like shrimp and otocinclus. The problem is algae growing fast enough to smother plants or block the view through the glass.'),
])}
'''

EN['article-plants-beginner.html'] = f'''
<h2>How to plant</h2>
<ul>
<li><b>Unpacking</b>: Plants that come in pots should have the pot and the rock wool around the roots carefully removed. Leftover rock wool can make roots rot.</li>
<li><b>Rinsing</b>: Rinse lightly under running water to shake off snail eggs and debris. If you are worried about snails, soak the plants separately for a few days and check.</li>
<li><b>Stem plants</b>: Strip a few lower leaves and plant each stem a few centimeters deep with space between them. Pushing in a whole bundle makes the inner stems rot easily.</li>
<li><b>Rosette plants</b>: For plants like cryptocorynes whose leaves spread from one point, bury only the roots and leave the crown where the leaves start above the substrate.</li>
<li><b>Use tweezers</b>: Holding the root tip with long tweezers and pushing it in at an angle disturbs the substrate less.</li>
</ul>

<h2>Why new plants "melt"</h2>
<p>Many plants are sold grown out of water (emersed). Once planted underwater, they grow new leaves suited to life underwater and shed the old ones, which can look like the leaves turning transparent or melting away. This is especially common with cryptocorynes. If the roots are alive, new leaves usually come up within a few weeks. Trim the melted leaves so they don&#39;t foul the water, and wait rather than pulling the plant out.</p>

<h2>Light levels and suitable plants</h2>
{T(['Light level','Suitable plants','Notes'],[
['Low','Anubias, java fern, mosses','Slow growing and easy. Avoid strong light so algae doesn&#39;t grow on the leaves'],
['Medium','Cryptocorynes, Echinodorus, some stem plants','Grow steadily with liquid fertilizer'],
['High','Carpeting plants, red plants','Need CO₂ and fertilizer together so the plants outpace algae'],
])}
<p>Start with about 6–8 hours of light a day and adjust as you watch plant growth and algae. If you raise the light intensity, raise CO₂ and fertilizer with it to keep things balanced.</p>

<h2>Nutrient signs on the leaves</h2>
{T(['What you see','Commonly suspected cause'],[
['Older leaves turn yellow all over first','Nitrogen deficiency'],
['New leaves come in white or pale yellow','Iron deficiency'],
['Small holes in leaves or damaged edges','Potassium deficiency'],
['Leaves get smaller and gaps between nodes get longer','Not enough light'],
])}
<p>These signs are only a guide, and several causes often overlap. Rather than adding a lot of fertilizer at once, change things a little at a time and watch the new leaves.</p>

<h2>Fertilizer and CO₂ options</h2>
{T(['Type','Features','Good for'],[
['Root tabs','Pushed into the substrate to feed through the roots','Root-heavy plants such as cryptocorynes and Echinodorus'],
['Liquid fertilizer','Dissolves in the water and feeds leaves and roots. Easy to dose','Epiphytes, stem plants, plain sand substrates'],
['Nutrient-rich soil','The soil itself releases nutrients for the first few months','Setups built around rooted plants'],
['CO₂ (DIY yeast or pressurized cylinder)','Supplies carbon for photosynthesis directly. Pressurized systems dose precisely','High light, carpeting plants, densely planted tanks'],
])}
<p>As a rule, raise fertilizer and CO₂ together with the light. Adding lots of fertilizer under weak light just leaves extra nutrients for algae.</p>

{FAQ([
('My plants are growing leaves above the water.','Stem plants that reach the surface often bend over or push leaves out of the water. Cutting the tops and replanting them gives you more plants, and the lower stems send out side shoots and fill in.'),
('Snails appeared after I bought plants.','Small snails hatching from eggs on new plants are common. Most are harmless species that eat leftover food, but they multiply when there is lots of food. Feed less and remove them as you see them, and their numbers settle down.'),
('Do I have to use fertilizer?','Fish waste also provides nutrients, so tanks with mostly epiphytes and slow growers can grow without fertilizer. The more plants and the brighter the light, the more fertilizer you need.'),
])}
'''

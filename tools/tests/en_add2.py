from add1 import T
from en_add import EN, FAQ

EN['article-shrimp.html'] = f'''
<h2>Water that suits cherry shrimp</h2>
<p>Cherry shrimp tolerate a fairly wide range for dwarf shrimp. The ranges below are commonly recommended; more important than the exact numbers is that <b>the values do not swing</b>.</p>
{T(['Parameter','Commonly recommended range','Notes'],[
['Temperature','About 20–26°C','Long periods of high temperature shorten lifespan and make low oxygen more likely'],
['pH','About 6.5–8.0','Avoid changing it quickly'],
['GH (general hardness)','About 4–8°dH','Minerals needed for molting. Too low can mean more failed molts'],
['Ammonia and nitrite','0','Shrimp react to these more sensitively than fish'],
])}

<h2>Breeding</h2>
<p>When conditions suit them, cherry shrimp breed without any special effort. When you see a female carrying eggs under her tail (berried), tiny babies usually appear about three to four weeks later. The babies look like small adults from the start and grow by grazing biofilm among moss and plants. Covering the filter intake with a sponge so babies are not sucked in, and providing plenty of hiding places, greatly improves survival.</p>

<h2>Keeping the color</h2>
<p>Cherry shrimp have been bred in many color lines, such as red, yellow and blue. If you mix different color lines in one tank, the colors tend to blend and fade over generations, often drifting back toward wild-type brown. To keep the color you want, keep one color line per tank and keep the most strongly colored shrimp as breeders. A dark substrate and background can also make their color look deeper.</p>

<h2>Common reasons shrimp suddenly die off</h2>
{T(['Cause','What you see','What to do'],[
['Failed molt','Dies with a white band around the middle of the body','Avoid sudden water changes, keep hardness from getting too low'],
['Copper or medication','Many die within a short time','Check medication and fertilizer ingredients, do a large water change'],
['High temperature','Activity drops and deaths continue in summer','Cooling fan, shorter lighting, more aeration'],
['Ammonia or nitrite','Deaths in a new or overstocked tank','Confirm cycling, feed less, test the water'],
['Household insecticide','Sudden mass deaths with no obvious cause','Cover the tank and ventilate when using sprays or foggers indoors'],
])}

<h2>Example 30 cm shrimp tank</h2>
<ul>
<li><b>Tank</b>: A small tank of around 30 cm. Very small volumes change in quality and temperature quickly, so avoid going too small.</li>
<li><b>Filtration</b>: A sponge filter. Babies are not sucked in, and biofilm grows on the sponge surface as a feeding spot.</li>
<li><b>Substrate</b>: Shrimp soil or fine sand. Soil also makes it easy to grow plants.</li>
<li><b>Hiding places</b>: Moss tied to driftwood, plus small rock gaps and dense-leaved plants.</li>
<li><b>Temperature</b>: Use a small heater if the room gets cold in winter, and have a cooling fan ready for summer.</li>
<li><b>Starting numbers</b>: After cycling, start with around ten shrimp and let breeding increase them naturally.</li>
</ul>
<p>For the first month or two, the most important things are testing often and feeding little. Once the tank settles, you will see the shrimp constantly picking through the substrate and moss for food.</p>

{FAQ([
('My shrimp are suddenly swimming around frantically.','Right after a female molts, males often swim around actively looking for her, so it is not always a bad sign. If it happens right after a water change or adding something new, and they crowd near the surface, suspect a change in water quality and test.'),
('How much should I feed shrimp?','In a tank with plenty of algae and biofilm, a small amount every few days is enough. If they cannot finish it within a few hours, feed less.'),
('Can I add shrimp to a fish tank as cleaners?','They can live with small, peaceful fish with small mouths, but most babies may be eaten. If you want the colony to grow, provide plenty of dense cover such as moss.'),
])}
'''

EN['article-temperature.html'] = f'''
<h2>Types of heater</h2>
{T(['Type','Features','Good for'],[
['Preset heater','Holds a fixed temperature (around 26°C). Simple','Small tropical tanks'],
['Adjustable heater','Set the temperature you want with a dial','When you need to match the temperature to your livestock'],
['Inline heater','Fits in the canister filter hose, so no heater shows in the tank','Planted tanks where you want a clean look'],
['Temperature controller + heater','A separate sensor measures the water and switches the heater on and off','Large tanks, turtle tanks, or when overheating is a worry'],
])}

<h2>Preparing for heater failure</h2>
<p>A heater can fail in two ways: it stops heating and the water cools, or it gets stuck on and the water keeps getting hotter. The second is more dangerous. The most basic safeguard is a thermometer placed away from the heater and checked every day. Adding a temperature controller cuts power when the water passes the set point even if the heater&#39;s own thermostat fails. In a large tank, two heaters each with half the needed wattage keep the temperature from dropping fast if one stops, and limit the damage if one overheats.</p>

<h2>Power cuts and changing seasons</h2>
<ul>
<li><b>Winter power cuts</b>: To slow cooling, cover the tank and wrap it in a blanket or insulation. A battery-powered air pump is worth keeping on hand for oxygen.</li>
<li><b>Spring and autumn</b>: Big day-night swings in room temperature make water temperature swing too. With the heater on, a warm afternoon can push the water higher than expected, so check the thermometer often in these seasons.</li>
<li><b>Humid summers</b>: High humidity makes cooling fans less effective. Shorten the lighting period and increase aeration to prevent low oxygen.</li>
</ul>

<h2>Warmer water holds less oxygen</h2>
<p>The amount of oxygen water can hold drops as temperature rises. For fresh water in balance with air, the dissolved oxygen is roughly as follows. At the same time, fish metabolism speeds up and uses more oxygen, so in hot summer water the two effects combine and oxygen runs short easily.</p>
{T(['Water temperature','Oxygen the water can hold (approx.)'],[
['20°C','9.1 mg/L'],
['25°C','8.3 mg/L'],
['30°C','7.6 mg/L'],
])}
<p>If fish hang near the surface gulping, oxygen may be low. Turning on an air pump or aiming the outflow at the surface to ripple it helps more oxygen dissolve.</p>

<h2>Typical temperature ranges</h2>
<p>These are rough, commonly recommended ranges. Sources differ a little even for the same species, so when keeping several species together, aim for the middle of the overlap.</p>
{T(['Livestock','Approximate range'],[
['Neon tetra','About 22–26°C'],
['Guppy','About 22–28°C'],
['Betta','About 24–28°C'],
['Corydoras (common species)','About 22–26°C'],
['Goldfish','About 18–24°C'],
['Cherry shrimp','About 20–26°C'],
['Axolotl','About 15–20°C, sensitive to warm water'],
])}

{FAQ([
('People say to raise the temperature for ich. Is that OK?','Raising the temperature a little to shorten treatment is common, but raise it slowly and stay within the range of every animal in the tank. Warmer water holds less oxygen, so run an air pump as well.'),
('Should the heater stay on all year?','In summer, when the room is well above the target temperature, the heater hardly runs. It only switches on when the water drops below the setting, so in most cases you can leave it on.'),
('Do native or coldwater fish need a heater?','Many native freshwater fish handle low temperatures, so indoors they are often kept without a heater. Still avoid places where the temperature changes quickly, and take extra care with heat in summer.'),
])}
'''

EN['article-acclimation.html'] = f'''
<h2>Choosing healthy fish at the store</h2>
<p>However carefully you acclimate, it will not help if the fish was weak to begin with. Check the following when choosing:</p>
<ul>
<li>Does it swim with fins spread, together with the group? Avoid fish that float alone in a corner with clamped fins.</li>
<li>Is the body free of white spots, cottony growths and red sores? If a tank holds dead fish or fish with these signs, it is best to skip that whole tank.</li>
<li>Is the belly not sunken? Ask whether it is eating, or watch at feeding time.</li>
<li>Is it breathing normally, not fast or gasping at the surface?</li>
</ul>

<h2>Getting them home</h2>
<p>Fish in a bag have limited oxygen and temperature control. Go straight home after buying if you can, and put the bag in a paper bag or box to keep it dark so the fish are less stressed. In winter, wrap it in an insulated bag or newspaper to stop it cooling; in summer, do not leave it somewhere hot like a parked car. If you use an ice pack, keep it from touching the bag so the water does not cool suddenly.</p>

<h2>How to drip acclimate</h2>
<p>For shrimp and sensitive fish, dripping water in a drop at a time is safer than pouring.</p>
<ul>
<li>Move the animals and their bag water into a clean container and place it lower than the tank.</li>
<li>Put one end of airline tubing in the tank and start a siphon so water flows down to the container.</li>
<li>Tie a knot in the tubing or fit a valve so it drips about one or two drops per second.</li>
<li>Wait until the water in the container is two to three times the starting amount. This usually takes 30 minutes to an hour or more.</li>
<li>Discard the water and net only the animals into the tank.</li>
</ul>

<h2>Quarantine tank checklist</h2>
{T(['Item','Why'],[
['A small tank (around 20–40 L)','Watch new arrivals on their own'],
['Sponge filter','A sponge kept in the main tank already has bacteria, so it works right away without cycling'],
['Heater and thermometer','Keep the same temperature as the main tank'],
['Hiding places (pots, artificial plants)','Cover reduces stress and lets you judge their condition accurately'],
['Lid','Prevents jumping in an unfamiliar tank'],
])}

<h2>Early signs of disease</h2>
{T(['What you see','Commonly suspected'],[
['White spots like grains of salt on body and fins','Ich (white spot disease)'],
['Fin edges turning white and wearing away','Bacterial fin rot'],
['White cottony growth on a wound','Fungal infection'],
['Gills moving fast, gasping at the surface','Poor water quality, low oxygen, gill disease'],
])}
<p>If you see symptoms, delay moving the fish into the main tank and look for the cause. When using medication, always check whether it is safe for tanks with shrimp or plants.</p>

<h2>Adding shrimp and snails</h2>
<p>Shrimp are more sensitive to water changes than fish, so acclimate them more slowly. Spend an hour or more drip acclimating, and keep the lights off right after adding them to help them settle. New shrimp often hide for a few days, so there is no need to lift decor to find them. Snails are fairly hardy, but snails or plants from another tank can bring disease or unwanted tiny snail eggs with them. If possible, keep them separate for a few days and check before adding them.</p>

<h2>First-week checklist</h2>
{T(['When','What to check'],[
['Day 1','No food or very little. Keep lights short, check they have found cover'],
['Days 2–3','Check they respond to food and swim with fins spread'],
['Days 4–5','Check there is no fighting with existing fish and no one is being chased'],
['One week','Test ammonia and nitrite to make sure the extra livestock has not pushed them up'],
])}

{FAQ([
('Is it safer to float the bag for a long time?','Longer is not better. Oxygen falls and waste builds up inside the bag. After a long trip the bag water may already be in poor shape, so once the bag is open, do not drag things out. After matching the temperature, acclimate in the usual steps.'),
('A fish is lying on its side during acclimation.','Transport stress can cause this briefly, but if it seems to be getting worse, do not drag out acclimation; put it in the tank, turn the lights off and leave it in peace.'),
('My existing fish got sick the day after I added new ones.','The newcomer may have brought a disease. Next time, quarantine first; for now, identify the symptoms and treat the whole tank appropriately.'),
])}
'''

EN['article-feeding.html'] = f'''
<h2>Types of food</h2>
{T(['Type','Features','Use'],[
['Flakes','Float, then sink slowly','Staple for small omnivores in the middle and upper water'],
['Granules (floating or sinking)','Choose size and sinking speed','Match to mouth size and swimming level'],
['Tablets','Sink fast and soften slowly on the bottom','Corydoras, plecos, shrimp and other bottom dwellers'],
['Frozen food (brine shrimp, bloodworms, etc.)','Very palatable and nutritious','Supplement once or twice a week; staple for carnivores'],
['Freeze-dried food','Easy to store and well liked','Soak before feeding to make it easier to digest'],
])}
<p>Rotating two or three foods rather than feeding only one gives more balanced nutrition and keeps fish eager to eat.</p>

<h2>Storing food</h2>
<p>Once opened, food oxidizes and loses vitamins when exposed to air and moisture. Rather than buying a big tub to use for ages, choose a size you can finish within a month or two. Close the lid tightly every time and keep it in a cool place away from sunlight and moisture. The top of the tank is warm and humid, so it is a poor place to store food. Do not refreeze frozen food after thawing; break off only what you need and thaw it.</p>

<h2>Feeding fry</h2>
<p>Newly hatched fry have tiny mouths and cannot eat regular food. Crush adult food into fine powder between your fingers or use a powdered fry food; freshly hatched brine shrimp makes them grow quickly. Fry have small stomachs and cannot eat much at once, so feed very small amounts several times a day. Leftovers build up fast, so change water more often in a fry tank.</p>

<h2>Health checks at feeding time</h2>
<p>Feeding time is the best time to check on your fish. If a fish that usually eats well ignores food, keeps spitting it out, or has an unusually swollen belly, look for other symptoms. If one fish in a group keeps getting pushed away from the food, try scattering food in several places around the tank.</p>

<h2>Feeding examples by species</h2>
{T(['Livestock','Food','Frequency and amount (example)'],[
['Neon and other small tetras','Small flakes, micro granules','1–2 times a day, what they eat in 2–3 minutes'],
['Guppies','Flakes, granules, occasional frozen food','Small amounts 1–2 times a day. Overfeeding easily bloats them'],
['Betta','Betta granules, frozen food','1–2 times a day, a few granules each time'],
['Corydoras','Sinking tablets, granules','Once a day, on the bottom around lights-out'],
['Bristlenose pleco','Vegetable tablets, blanched vegetables','Once a day or every other day, in the evening'],
['Cherry shrimp','Shrimp food, blanched vegetables','A small amount every few days, what they finish in a few hours'],
['Semi-aquatic turtles','Turtle pellets, plus animal protein','Daily when young, about every other day as adults'],
])}
<p>The table is only a starting point; adjust to the number of animals, water quality and their size.</p>

<h2>Choosing a feeding time</h2>
<p>Feed when the lights are on and the fish are fully awake and active. Right after the lights come on, some fish are not ready to eat, and just before lights-out it is hard to check for leftovers. Feeding at about the same time each day trains fish to gather then, which makes them easy to watch and makes any fish that is not eating stand out. Feeding nocturnal bottom dwellers separately around lights-out avoids competition with the fish above.</p>

{FAQ([
('My fish always look hungry.','Fish learn to gather and beg when a person approaches. That alone does not mean they are hungry. If their bellies are not sunken and they are not getting thin, the current amount is fine.'),
('Is once a day or twice a day better?','Once a day is often enough for adult fish; if you feed twice, make each portion smaller. For the same daily total, splitting it is easier on digestion and on the water.'),
('When should I remove leftover food?','Net or pipette out anything still left a few minutes after feeding. If bottom-dweller tablets are still there several hours later, feed less next time.'),
])}
'''

EN['article-electricity.html'] = f'''
<h2>Worked example: a 60 cm tank</h2>
<p>Let us estimate a month of use for a typical 60 cm planted tank. Wattages and running times are examples and will vary with the actual products and room temperature.</p>
{T(['Equipment','Power','Running per day','Per month'],[
['Canister filter','15 W','24 hours','About 10.8 kWh'],
['LED light','30 W','8 hours','About 7.2 kWh'],
['Heater (winter)','150 W','6 hours on average','About 27 kWh'],
['Air pump','3 W','24 hours','About 2.2 kWh'],
['Total','','','About 47 kWh'],
])}
<p>Multiply by the price per kWh on your electricity bill to get the cost. In this example, the heater alone accounts for more than half of winter use, and in summer, when the heater barely runs, the same tank uses only about 20 kWh a month. If your household is near the edge of a tiered pricing band, the tank&#39;s share can raise the bill by more than its own usage suggests.</p>

<h2>Checking actual power use</h2>
<ul>
<li><b>Product label</b>: Check the wattage on the unit or in the manual. Heaters list their maximum, so actual use is lower.</li>
<li><b>Plug-in power meter</b>: A meter between the outlet and the device measures the energy actually used. For devices that cycle on and off, like heaters, leaving it in for a few days and reading the total is most accurate.</li>
<li><b>Measure again each season</b>: Heater and chiller use changes a lot with the seasons, so check again when the season changes rather than measuring once.</li>
</ul>

<h2>What makes a heater run longer</h2>
<p>How long a heater runs depends most on the <b>difference between water and room temperature</b>. Holding 26°C in an 18°C room takes far more heater time than in a 22°C room. The larger the water surface exposed to air, and the more evaporation without a lid, the faster heat escapes. Evaporating water carries heat away with it, so simply fitting a lid often cuts heater use noticeably. Keeping the tank away from outside walls and windows helps for the same reason.</p>

<h2>Turtle tanks spend more on lighting</h2>
<p>Turtle tanks use electricity differently from fish tanks. A basking spot lamp and a UVB lamp need to run for several hours a day, and lamps that give both heat and UVB draw a fair amount of power. Turtle tanks also use a filter one or two sizes larger, so they usually use more electricity than a fish tank of the same size. Run lamps on a timer during the day only, and choose lamp height and wattage to suit the size of the basking area to avoid wasted power.</p>

<h2>Thinking about power when choosing equipment</h2>
<p>Considering power use when you first choose equipment adds up over the years. There is no need for a heater far larger than the tank needs; two heaters of suitable size are better for both safety and efficiency. For filters, pick the one with lower power draw at the same flow, and flow control lets you run only as much as you need. Do not choose an air pump much bigger than the number of air stones you use. For lighting, match the brightness to your plants first; dimming and timer features make it easy to cut use to suit the season and the algae situation. Plugging all the tank equipment into one power strip lets a single power meter show the whole tank&#39;s use at once.</p>

{FAQ([
('Can I save power by turning the filter off at night?','A filter uses little power, while switching it off starves filter bacteria of oxygen and raises the risk of water problems. Leave the filter out of your savings plan.'),
('How much do I save by switching to LED?','For the same brightness, LEDs often use less power than fluorescent tubes. High-output planted-tank LEDs can still draw a lot, so compare the labels.'),
('What about running the air conditioner instead of a chiller in summer?','Cooling the whole room cools the tank too, but running an air conditioner just for the tank uses far more electricity. First see whether a cooling fan and a shorter lighting period are enough.'),
])}
'''

EN['article-layout.html'] = f'''
<h2>Common layout styles</h2>
{T(['Style','Features'],[
['Nature style','Recreates natural scenery such as forests and riverbanks with driftwood, rocks and many plants'],
['Iwagumi','Builds the structure from rocks alone and uses few plant species for a clean, simple scene'],
['Dutch style','Uses little or no hardscape and arranges plants of different colors and leaf shapes in layers like a flower bed'],
['Biotope','Recreates the substrate, wood, plants and fish of a particular river region'],
])}
<p>At first, pick one style and follow it. Mixing several styles easily makes a tank look busy.</p>

<h2>Setting up, step by step</h2>
<ul>
<li><b>Substrate</b>: Lay base fertilizer first if you need it, then soil or sand sloping higher at the back.</li>
<li><b>Hardscape</b>: Place rocks and driftwood first. Take your time with the composition at this stage; photographing it from the front makes the balance easier to see.</li>
<li><b>Add a little water</b>: Fill just enough to cover the substrate, or mist it, to make planting easier.</li>
<li><b>Plant</b>: Plant tall background plants first, then work forward to the foreground, and tie epiphytes to wood and rocks.</li>
<li><b>Fill and connect equipment</b>: Lay plastic or a plate down and pour slowly onto it so the substrate is not disturbed, then connect the filter and heater.</li>
</ul>

<h2>Preparing driftwood and rocks</h2>
<p>New driftwood floats and releases tannins that turn the water brown. Soak it in a large container for days or weeks, changing the water, or boil it if it fits, to draw out tannins and make it sink. Wood that still floats can be anchored to a rock or buried in the substrate. It is also worth checking rocks for minerals that dissolve. If a few drops of vinegar make a rock fizz a lot, it contains calcium carbonate and can raise hardness and pH, so avoid it with animals that like slightly acidic water.</p>

<h2>Tips by tank size</h2>
{T(['Tank','Tips'],[
['30 cm or less','Use fewer pieces and make the focal point clear, like one large rock or one piece of wood. Small-leaved plants suit it well'],
['45–60 cm','A good size to practice triangular or concave layouts. Room for foreground, midground and background'],
['90 cm and up','Several rock groups or pieces of wood can be linked into a flow. Leave plenty of open water for schooling fish'],
])}

<h2>Common mistakes</h2>
<ul>
<li>Decor pressed right against the front glass, leaving no room for cleaning tools</li>
<li>All rocks and plants at the same height, which looks flat</li>
<li>Too many plant species from the start, which makes upkeep hard</li>
<li>Driftwood floating up or plants pulling loose from buoyancy after filling</li>
</ul>

<h2>Planning for how it will grow</h2>
<p>A layout is really finished weeks or months after setup, once the plants have grown in. Stem plants grow fast and quickly fill the back, while epiphytes and moss slowly cover the driftwood. Rather than filling every gap at the start, leave room to grow and trim to match. Cutting the tops of stem plants and replanting them makes them bushier, and trimming them to height keeps the slope from back to front. Trim a little and often rather than a lot at once to keep the shape, and net out cut leaves right away to protect water quality. Photographing the tank from the front every few weeks makes it easy to see which parts need work.</p>

{FAQ([
('Is a layout hard to change once it is set?','Changing hardscape like rocks and wood means replanting and disturbing the substrate, which can upset the water for a while. That is why it pays to think the structure through before filling. Plant placement can be adjusted bit by bit as they grow.'),
('The water is brown from the driftwood. Is that OK?','It comes from tannins and is harmless to most fish; for species that like slightly acidic water it is even natural. If you dislike the color, use activated carbon for a while or let water changes fade it.'),
('Can I mix artificial and live plants?','Yes. Artificial plants do not absorb nutrients, though, so they do nothing to reduce algae; if algae is a problem, increase the share of live plants.'),
])}
'''

EN['article-turtle.html'] = f'''
<h2>Species compared</h2>
{T(['Species','Adult size (approx.)','Water','Features'],[
['Common musk turtle','Shell about 10–13 cm','Fresh','Small, so often chosen for indoor keeping. Spends a lot of time walking on the bottom'],
['Razorback musk turtle','Shell about 15 cm','Fresh','Shell rises to a ridge like a roof. Swims relatively well for a musk turtle'],
['Diamondback terrapin','Females about 20 cm+, males about 13 cm','Brackish','Large size difference between sexes. Very active, needs plenty of swimming space'],
])}
<p>Musk turtles and terrapins often live for decades. Rather than judging by hatchling size, first think about whether you can provide a tank for the adult size and decades of care.</p>

<h2>Tank size</h2>
<p>Turtles need more space quickly as they grow. A 60–90 cm tank is common for one adult musk turtle, and an active terrapin needs more. A short tank leaves too little swimming room, while extra height alone is wasted on musk turtles kept at a low water level. When choosing a tank, look at floor area and at enough height above the dock that the turtle cannot climb out. With more than one turtle, competition for food and basking spots means you need more space still.</p>

<h2>Hygiene: watch out for salmonella</h2>
<p>Reptiles, turtles included, can carry salmonella even when they look healthy. Always wash your hands with soap after touching the turtle, its water or tank equipment. Do not wash the tank or equipment in the kitchen sink, and teach young children not to put their hands in their mouths after touching a turtle. These basic habits greatly reduce the risk.</p>

<h2>Signs of health problems</h2>
{T(['What you see','Possible causes'],[
['Swollen eyes that stay closed','Vitamin deficiency, poor water quality'],
['Soft shell, or white rotting patches','Lack of calcium or UVB, too little basking, infection'],
['Swimming lopsided, runny nose or open-mouth breathing','Possible respiratory infection'],
['Not eating or basking for several days','Temperature or lighting problems, illness'],
])}
<p>If you see warning signs, check water temperature, lamps and water quality first, and if symptoms continue, consult a vet who treats reptiles.</p>

<h2>Do not hibernate them casually</h2>
<p>Even for species that overwinter in the wild, hibernating a turtle at home is not easy. If the temperature drops only partway, metabolism slows but the turtle cannot fully rest and loses condition, and a turtle that is not in good health can be at risk during hibernation. Without enough experience, it is safer to keep the water at a steady temperature with a heater, run the lamps as usual, and keep the turtle active through winter.</p>

<h2>Feeding amounts and calcium</h2>
<p>Turtles keep eating whenever they see food, so it is important to set a portion. Young turtles are growing and are fed daily; adults are often fed about every other day. Give an amount they finish within a few minutes, and remove leftovers right away. Calcium matters for shell and bone, so along with turtle pellets some keepers add a calcium source such as cuttlebone. The body only uses calcium properly with UVB exposure, so food and lighting go together.</p>

{FAQ([
('How often should I change turtle water?','Turtles produce a lot of waste, so change water more often than in a fish tank. Even with a large filter, do a partial change at least once a week, and more often if the water smells or turns cloudy.'),
('Can turtles live with fish?','Turtles see small fish as food, and fish may nip turtles. Keeping them separately is recommended.'),
('Can sunlight through a window replace a UVB lamp?','Sunlight that passes through window glass has almost no UVB left. A tank by a window can also overheat quickly, which is dangerous. For indoor turtles, a UVB lamp is the standard.'),
])}
'''

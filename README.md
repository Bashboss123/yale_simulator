# Yale Simulator release

This release uses one name in the title screen, browser tab, dialogue and notes. Build it with `bash bundle.sh && python3 campus_build.py && python3 package_web.py && python3 package_simulator.py`. The last step writes Yale-Simulator.html, Yale-Simulator-Web.zip and Yale-Simulator-Source.zip.

The live site is https://yale-simulator.vercel.app. To publish, commit the rebuilt index.html with the source, push to main, then deploy that commit in Vercel. A push does not publish by itself unless this repository is connected to the Vercel project. Vercel runs `node analytics.cjs`, serves the public folder and hosts the two functions in api.

- **Map.** The full map frames the numbered landmarks and leaves out traffic. Nearby numbers move apart with a line back to their place. A person's name appears once selected. Search still reaches every place.
- **Campus Circuit.** Press Space to boost, S or Down to brake, Shift to drift and R to reset. Brake takes priority. Clean drifts restore boost. Timing gates compare splits against your best lap. The flag is on the sidewalk by Sweetgreen. Barriers line both sides of the course. Contact slides the car along and costs speed according to the angle. Yellow boards mark the outside of bends. The camera follows heading and ground height with a short lag. Run `node test-circuit.cjs`.
- **Broadway traffic.** Cars merge before the Sweetgreen fork. Run `node test-broadway.cjs` for a two-minute simulation or supply an integer seed for a different traffic pattern. Run `node test-signals.cjs` for the wider street network.
- **Materials and lighting.** Adaptive and Ultra use Three.js physical material parameters, GGX lighting and ACES filmic tone mapping. WebGL 2 renders the scene. WebGPU computes reflection weights once when available, with an analytic fallback. Adaptive can drop detail to maintain speed. Performance keeps the simpler shading. The generated `three-shaders.js` is committed for offline builds. To refresh it after material changes, install the dev dependencies and run `node make-pbr.cjs` before bundling.
- **Rooftops and Grove Street.** Run `node test-hillroofs.cjs`, `node test-college-roofs.cjs` and `node test-roofs.cjs` for mesh coverage and rooftop movement. Run `node test-cemetery.cjs` for the enclosure and gate.
- **Naked Run.** One straight hall at five speeds, drawn by drawRunnerHall in nakedrun.js. (Commit 5a71671 has the earlier route from Sterling's main hall down to Bass and back, with its survey tool run-clear.cjs.) Move between three lanes, jump over books (Space, W or up) and slide under banners (S or down); phones have buttons and swipes. Candy fills the sugar bar, and a full bar gives four seconds of smashing through everything. Three hits and the guard catches you; four clean dodges win one back. Obstacles stand only on straight stretches with room for three lanes, measured in runclear.js. After changing the route or either library's plan, run `node run-clear.cjs` and build again. Run `node test-nakedrun.cjs` and `node test-dodges.cjs`.
- **Surfaces.** The shader in gl.js adds weathering, individual stones, brick tones, slates, bark, leaves, lawn patches, fallen leaves, worn slabs and road cracks to every building and street. The Performance setting leaves these out. Adaptive drops them for the visit if the frame rate falls.
- **Jumping.** Space jumps, Shift makes it higher and a second press in the air does a front flip. Low ceilings limit the height. Other players see the height but not the flip. Run `node test-leaps.cjs`.
- **Trees.** grove.js builds oaks, elms and spruces from a trunk, forking limbs, a dark core and about 200 leaf sprays that turn toward the viewer. The shader lights them as a round crown. Lanman-Wright's court trees and the oak by its south gable are placed from the photographs linked in wright.js.
- **Traffic.** cars.js holds eight body styles, from bubble cars to supercars, each with its own pace. traffic.js fills the streets around you, reads the road ahead along each car's route, lets quicker cars pass slower ones, takes turns at junctions and picks the emptiest way on. A lane change is steered: `steerAcross` builds up sideways speed and lets it go again, `driftAngle` turns the car to match, `turnRack` turns its front wheels, and the indicator on that side flashes. Check with `node test-leaps.cjs`.
- **People at work.** cast.js animates everyone who stays in a room: typing, reading, writing, shelving, serving, brewing, eating and talking, plus staff who walk a route. Rooms add them with castMember. Check with `node test-cast.cjs`.
- **Steep Café.** steep.js holds the café: the timber ceiling, black tiled servery, stair, upper level and terrace, from photos supplied by the project owner and the architects' plan. The photos and the plan are not part of the game. See Science Hill below.
- **Walls.** The fragment shader in gl.js lays brick and stone courses in metres over the painted facades, with mortar, block color, relief, window shadows, blinds and sky reflections.
- **Window frames, shutters, piers and cornices.** fittings.js draws them as real meshes. There is one small model for each kind of facade, placed on every bay with GPU instancing, and only those near the camera are drawn. The parts follow the same drawing as facade.js. Moldings are mitered at the corners. A modeled window steps aside where a hall has a door or window of its own. Run `node test-fittings.cjs` after a change.
- **House roofs and siding.** architecture.js gives houses gabled or hipped roofs with eaves. The clapboards are drawn in meters in gl.js. The shapes and colors of the roofs are estimates.
- **Surface scans.** Stone, brick and slate use photographed surfaces from Poly Haven, released as CC0: sandstone_blocks_05, sandstone_blocks_08, brick_wall_006 and roof_slates_03. make_materials.py packs them into materials.js. That file follows the program at the end of the page, so the campus opens before the scans arrive. The Performance setting leaves them out, and Adaptive drops them if the frame rate falls.
- **Battell Chapel.** battell.js holds the exterior and the way in from Old Campus and Elm Street, battellroom.js the interior. Sources are the chaplain's office, the John Canning restoration notes and the New Haven Building Archive. No photographs of the chapel are included. Check with `node test-battell.cjs`.
- **Lanman-Wright Hall.** wright.js models the sandstone wings, oriels and raised court. Check with `node test-lanman.cjs`.
- **The other Old Campus halls.** oldhalls.js draws Connecticut, McClellan, Welch, Lawrance, Farnam, Durfee, Phelps, Vanderbilt, Bingham, Street, Linsly-Chittenden and Dwight halls from photographs, with real openings, dormers, porches and towers. `hallKit` holds the shared parts. Views used: https://buildingsofnewengland.com/tag/yale-university/ and https://lostnewengland.com/tag/yale-university/. Wall lines come from the campus map. Storey heights and window spacing are read off the photographs. Courtyard, College Street, Elm Street and other sides without a photograph repeat the same bays, so they are estimates. No photographs of the buildings are in the game. The sash bars are drawn in the shader (id 44 with a tint above 2.5).
- **Sterling Library outside.** smlfront.js draws the High Street front, the low side wings, the vestibule links, the garden walls, the York and Wall Street sides, the slate roofs and the book tower. `sterlingHall` holds the building, `sterlingPortal` the entrance and `sterlingTower` the stacks. Positions follow the 1931 floor plan and photographs in https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/intro and the plates at https://leelawrie.com/works/sterling-memorial-library. The roofs over the rear ranges are lower than the plan suggests, so that the rooms stay inside. No photograph is part of the game. Check with `node test-cross.cjs`.
- **Sterling Library's courtyard.** smlcourt.js draws the Selin Courtyard from the [1930 plan and photograph](https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/librariancourtyard) in Yale Library's exhibit: brick walls with stone trim, the cloister arcade, flagstone walks, the lead fountain, benches and two trees. `courtPaths` replaces the mapped paths so that walkers stay on the stones, and `surveyHeight` keeps the lawn level with the floors. Planting and window positions are estimates.
- **Linonia and Brothers.** linonia.js draws the room as restored in 2024, after photographs in [Yale News](https://news.yale.edu/2024/04/15/five-things-know-about-lb-room). `linoniaSheet` paints the oak panels, the herringbone floor and the rug. The picture over the fireplace is our own. Check both with `node test-sterling.cjs` and `node test-cast.cjs`.
- **Shuttles.** shuttlebody.js draws the blue and white bus from two reference photographs. The window poster uses lettering only and the plate is blank. shuttle.js runs the weekday Blue, Orange, Red, Brown and Gold lines all day. Their routes and stops are in shuttle-lines.js, traced onto the game's streets from the public map at yale.downtownerapp.com by `node shuttle_lines.cjs routes.json stops.json`. Stops beyond the map are left out. Check with `node test-recreation.cjs` and `node test-transit.cjs`. shuttleroom.js builds the inside: seats, driver, riders and an aisle to walk. F gets off anywhere, at the nearest clear spot on the sidewalk. The interior's layout is modeled, not measured.
- **Bladderball with a friend.** ballduo.js plays the match between two browsers over the private room in duo.js. The host runs the ball, the clock and the computer players and sends them about twenty times a second; the guest sends its own position and kicks. A pause shows when either player switches away, and the match ends for both when one leaves. Check with `node test-ballduo.cjs`.
- **Phones.** touchui.js drops key names from button labels on touchscreens. The rules at the end of the style block in layout.html keep prompts clear of the joystick.
- **Games on campus.** venues.js starts Bladderball on Old Campus, the Naked Run at Sterling and the race at the Elm Street flag or on any street while driving. A sign and a map pin mark each place, Enter starts the game and leaving returns the player to the same spot or car. Check with `node test-venues.cjs`.
- **Classrooms.** classrooms.js holds the teaching interiors of WLH, SSS 114, Sloane Physics Laboratory and SCL 110. Each is a separate metre-based model entered with F, like the suites in dorms.js. The photo and plan guide in `classrooms/` is served at `/classrooms.html`, so a release must copy that folder's files into `public/`.
- **Silliman's main entrance.** silliman.js lays out the raised terraces, brick walls and flights of steps from photographs supplied by the project owner, the college's own [map](https://silliman.yale.edu/) and the aerial survey. The College Street archway leads across the west terrace and down six steps to the lawn. Step counts, planting and garden furniture are estimated.
- **The residential colleges.** resco.js builds twelve colleges range by range from rescodata.js, whose eaves, ridges, gables and chimneys were fitted to [Connecticut's 2023 aerial survey](https://cteco.uconn.edu/) (laser heights and photographs) over the walls on the campus map. rescomarks.js adds the towers, cupolas, bays and halls that single out each college, rescocourts.js lays out 30 courtyards from the aerial photographs, and rescomodern.js builds Morse and Ezra Stiles. davenportyork.js draws Davenport's York Street front and its rooftop lanterns. Wall stone, brick and windows follow published photographs, listed beside each style. Window spacing, the sides that no photograph shows, planting and furniture are estimated. The plates of the Memorial Quadrangle in [The American Architect, November 9, 1921](https://electro.nekrasovka.ru/books/6285544/pages/7) were used to check Branford and Saybrook. `rescoFit` moves a range's edges onto the mapped walls, `rescoFlashing` closes the gaps between ranges with lead at eave height, and `rescoArchway` frames each covered walk. Pierson's dining hall is a building of its own, cut from Davenport's outline in `joinAlley`, and Library Walk reaches it from York Street under the tower. `rescoWings` gives the measured ranges and `rescoCourts` the courts, both in a college's own directions (see `rescoFrame`).
- **College rooms.** suites.js places a walk-in dining hall, common room or library in each college, with a real door on the courtyard. Branford's library opens from Calliope Court and Jonathan Edwards' Taft Library from the raised court of Weir Hall. suitekit.js holds the shared panelling, hearths, tables and lamps, and rescorooms.js dresses each room after published photographs. dcfurnish.js does the same for Davenport. Where no plan has been published, the room sizes, the way rooms join and the furniture are estimated, and portraits show invented sitters.
- **College steps, terraces and side gates.** collegesteps.js raises or sinks parts of eight colleges' courts and joins them with flights of steps. `sideGates` in gates.js adds twelve more archways, such as Branford's on York Street and Saybrook's on Elm Street. Positions follow college maps, photographs and the aerial survey. Step counts and heights are estimated.
- **College archways.** collegeportals.js gives each college its own gate. Branford's oak gate follows a [New Haven architect's photographs](https://cwarchitectsllc.com/project/yale-saybrook-gates/), as does Saybrook's lattice. Franklin and Murray follow [Yale's design booklet](https://newresidentialcolleges.yale.edu/sites/default/files/files/res_coll_booklet_e21_web.pdf) and [2017 photographs](https://news.yale.edu/2017/08/17/inside-pauli-murray-and-benjamin-franklin-colleges). Moldings at the other colleges are interpretive. Courtyard walks in campus.js are widened to match Esri World Imagery, looked at and not copied.
- **Indoor light.** indoor.js maps which spots are inside a room, for one building at a time, and gives the shader the kind of light and the ceiling height. Rooms stay lit and the street stays dark whichever side of the door the player is on. It covers Sterling, Commons, Woolsey Hall and its Rotunda, Battell Chapel, the Yale Science Building, Kroon Hall and Sterling Chemistry. A new building to walk into needs an entry in `planIndoor`.
- **High Street walk.** highwalk.js lays the paved walk from Elm Street to Sterling, with planted beds, low walls, bollards and shade trees. It follows a [360-degree campus tour](https://www.youtube.com/watch?v=o-k2Vbqp_FM). Widths and planting are judged from the video.
- **Traffic lights.** signals.js puts a light at each junction where OpenStreetMap records one. A light stays green until somebody waits on the other street. Cars, shuttles, motorcycles, calm patrol cars and people crossing obey it. Poles and lampposts stand on a sidewalk: `streetGap` keeps them off every street, and `onIsland` off traffic islands. Check with `node test-signals.cjs`.
- **Indoor camera.** indoorView in player.js keeps the third-person camera inside Sterling, Bass, Beinecke, the Peabody gallery and Davenport's dining hall. V switches to first person. Check with `node test-indoors.cjs`.
- **Challenge rules.** noTeleport in challenges.js blocks every shortcut that moves the player while a challenge runs. New shortcuts must ask it too. Handsome Dan then waits by the Women's Table, and the president and the dean stay where they are. At other times they move between their places in leaderHaunts, all on Cross Campus for the president, (encounters.js), and leaderClues in trail.js keeps the clues in step.
- **The Midnight Catalogue.** vault.js holds the story around the eight chapters: the maze and its Keeper under the Tomb, the writing in the Bible's margin, the choices with the president and the dean, the echo at Harkness, the two hidden chambers and four endings. Choices are kept in localStorage under eliArchive2. `node test-challenges.cjs` plays it from start to finish.
- **Cars.** chassis in traffic.js handles steering, grip and body roll, and exchangeImpact in crashes.js passes momentum between cars. Check with `node test-crashes.cjs`.
- **Paths that join up.** hillyard.js draws the walks of Science Hill as one pavement: `hillWays` lists each walk with its levels, `hillFlights` the steps on them, and every junction is rounded. campus.js `joinWalks` carries walks of the map on to the next sidewalk or path, and `dropStubs` removes the leftovers. steps.js keeps flights no taller than the ground they climb, and streets.js paints paved yards and sidewalks as sharply as the walks. Check with `node test-walkways.cjs`, which walks the hill and lists the loose ends.
- **Sterling's courtyard door.** The archway behind the display cases has two glazed oak leaves (doors.js, 'Selin Courtyard') under a leaded pointed head (smlcourt.js `courtDoorHead`). They swing open to whoever walks up. The wide arch from the aisle beside the nave has the same doors ('Selin Courtyard aisle'); `courtDoors` lists both.
- **Seeing other players move.** friendmoves.js turns the few updates a second that arrive about another player into steady movement: legs follow the ground covered, feet come together on stopping, and jumps and flips play out in full. The player counts jumps and flips in the last digits of the walk cycle number, so the packet keeps its 18 numbers and older pages still work. test-friends.cjs plays both sides at three update rates. A driven car is shown a moment late from a short list of past places with the time each was sent (`trackCar`, `rideTrack`), so it runs evenly for whoever rides along, and the riders' camera moves after the car. `myZone` and `myHeight` tell which floor a player is on: the lower floors of Bass, the music library's mezzanine, upstairs at Steep, or a dorm room with its own plan. Older pages read those players as indoors.
- **Crash damage.** cardamage.js keeps the knocks a car has taken and where they landed. markCar records one, and bendMesh makes that car's own bent copy of the shared body: dents, a folded hood, a sagging bumper, dead lamps, cracked glass and scratches. Past a point the engine smokes and loses up to a fifth of its top speed. Below 3 m/s nothing is marked. A car left 170 m behind for 45 seconds is repaired. Damage is local, so a friend in multiplayer does not see it. Check with `node test-damage.cjs`.
- **Conversations.** Press C near someone to talk, and the player says every second line. Each row in chatter.js is one exchange, with the speakers taking turns. Set `strangersTalk` to false there to silence people met by chance. Check with `node test-chatter.cjs`. The president and the dean carry the names of Yale's president, Maurie McInnis, and the dean of Yale College, Pericles Lewis, but every line is invented and labeled as parody. Keep their lines kind.

## People, cars and lawns

Moving things use rounded surfaces. smooth.js joins rows of points into a skin with a
normal at every corner, and packs the color into one number so the vertex size stays the
same. carbody.js builds eight car bodies from cross sections and bikebody.js the motorcycles.

avatar.js holds one model, first drawn for the main character, that everybody wears. bodies.js builds it from rounded rings and limbs that bend at the joints. Every corner carries its own normal and its place on the garment, and the shader in gl.js turns those into cloth folds, strands of hair and skin (ids 117.1 to 117.35). looks.js dresses it and faces.js draws the face. Only the four people nearest the camera get every polygon. Farther away the model drops to about 1,600 and then 800 triangles, which keeps crowds as fast as before. Keep it that way: measure drawPeople() after adding detail.

campuslife.js sets up the scenes outdoors: friends talking, picnics, students reading,
frisbee, joggers, dog walkers and a campus tour. They follow the clock, go indoors when it
rains and thin out at night. Passers-by check their phones, drink coffee, walk with a
friend, wave, and put up umbrellas in the rain.

grass.js keeps 64 squares of standing grass around the camera. The vertex shader looks up
the painted ground at each root, so blades grow only where the ground is lawn. People and
cars within 27 meters cast real shadows from a small second shadow map. The Performance
graphics setting turns the grass and the moving shadows off.

gait.js works out each step: a foot lands on its heel, rolls, pushes off from the toes and
swings through, and the knee follows from the length of the leg. faces.js holds fourteen
expressions as a few numbers each. People drift between them, talk, squint in the rain and
yawn at night. The main character reacts to running, jumping and falling.

Run test-people.cjs and test-realism.cjs after changing any of these.

### Streets that push back
`gallery.js` draws the Yale University Art Gallery. The map has one outline of even height, so splitGallery() divides it into Swartwout Hall (1928), Louis Kahn's building (1953) and the loading dock. d runs along Chapel Street from High Street to York Street and u runs into the building. The stone bridge over High Street is in `higharch.js`. Shapes follow the photographs at [SAH Archipedia](https://sah-archipedia.org/node/83397) and [Buildings of New England](https://buildingsofnewengland.com/tag/skybridge/); heights are measured against people in them, and the backs that no photograph shows are estimates. Check with `node test-gallery.cjs`.

`impacts.js` holds everything a vehicle can hit. Stoplight poles are steel and always stop a car. Lampposts hold below 5 m/s and fall above it; benches hold below 6 m/s and tumble above it; tables, planters and racks always hold. On foot and on a bicycle, poles are solid. Officers on foot (`police.js`) go down like anyone else and get up again. The president, the dean and Handsome Dan still step aside.

### Shared scooters
`scooters.js` stands Veo scooters where Veo's public New Haven feed showed them parked on 2026-12-29 ([GBFS feed](https://cluster-prod.veoride.com/api/shares/name/nhv/gbfs)). Groups within 22 m became one stand, moved to the nearest open pavement; 50 of 69 groups fall on streets this map covers. Stepping off leaves the scooter where you are.

### Choices people make
`behaviors.js` adds one decision at a time on top of the walk to class: jump clear, run, help someone up, film, applaud a flip, stop for a friend, rest on a bench, take a call, read a map, tie a shoe, watch a chase, or borrow a scooter. `campuslife.js` adds a guitarist with listeners, cyclists, scooter riders and the grounds crew.

### Sound of machines
`engines.js` works out every loop in the browser (`roadHush` there sets how loud all traffic is); nothing is a recording. Engines are trains of exhaust pulses (three, four, six or eight cylinders, a V-twin, a diesel) driven through five gears. It also makes the freewheel, tires, water, walk signals, a guitar, thunder and the hour from Harkness Tower.

### Goals in Bladderball
`goalshow.js` runs for 4.4 seconds after a goal. The ball hits a net, the camera turns to the last player of that side to touch the ball, and that side celebrates. F skips it. With a friend, the host sends `['goal', team, who, own, blue, gold]` so both screens name the same scorer. With reduced motion the camera stays put.

### Light after dark
`nightlight.js` draws all lamps, doorways and shop windows within 160 m into one 256-pixel map of the ground, so the shader looks them up once. The six closest vehicles get real headlights.

## Seasons and moving shadows

seasons.js follows the calendar in New Haven, or the season chosen with the Season button.
Autumn colors the broadleaf trees and drops their leaves, winter bares them, and spring
brings blossoms. Snow lies when the weather feed reports it, and always when Winter is
chosen. The dates and the share of each color are estimates. Pavement gets wet within
fifteen seconds of rain and dries over ten minutes.

shade.js drifts cloud shadows over the campus in sunshine and lets the six people nearest
the camera cast shadows under the street lamps. The Performance graphics setting turns
both off.

## Light and surfaces

Depth is stored as near distance over distance in a floating point buffer, through EXT_clip_control, so the graphics chip skips hidden walls and trees before shading them. Browsers without it write a logarithmic depth from each pixel, as before, which looks the same and runs slower. adapt() in gl.js watches the typical frame time and changes how many pixels are drawn: Ultra starts at 86 percent of its full size and can go down to 60 percent.

effects.js holds the second drawing pass. In Adaptive and Ultra the picture is drawn in high dynamic range, and bright lamps, signs and screens spread a glow. Adaptive falls back to the plain path when the computer cannot keep up, and Performance never uses it. The Women's Table and the Selin Court fountain reflect the scene around them in a real mirror pass. Wet streets and other glossy surfaces reflect what is already on screen, disturbed by ripples. Windows show rooms behind the glass, worked out in the shader without extra geometry. Car paint has a clear coat, and cars close by gain seams, handles and lights in carbody.js. atmosphere.js draws rain, splashes, snow and falling leaves on the graphics card.

## Science Hill

Search for Science Hill on the map. Choose a Walk in result and walk straight ahead through the marked opening. Kline Tower, Steep Café and Marsh Lecture Hall each have their own result. Entrance markers appear with labels enabled when approaching on foot. Walk back through the same opening to leave.

Kline Tower's ground floor, the glass link, Steep Café, the concourse below and Marsh Lecture Hall are one connected place. Take the straight stair down from the café, or the south door under the end of the Yale Science Building. At the counter, use the interaction prompt, then sit at a table. Marsh has a prompt at its free seats.

collegework.js adds the dormers and chimneys of Davenport's brick ranges. Their number and places are estimated. The painted windows on brick and stone walls are set back in the shader (recess in gl.js), which adds no geometry.

tsai.js draws Tsai CITY and lets you walk in from either side. The rooms were measured from the architects' ground floor plan on [Global Design News](https://globaldesignnews.com/weiss-manfredis-elliptical-glass-pavilion-for-students-on-yales-new-haven-campus-stands-out-from-the-brutalist-and-gothic-style-buildings/), and the finishes follow photographs there, at [Weiss/Manfredi](https://www.weissmanfredi.com/projects/525-tsai-center-for-innovative-thinking-at-yale-university) and in [Architectural Record](https://www.architecturalrecord.com/articles/14857-tsai-center-for-innovative-thinking-at-yale-by-weissmanfredi). The upper floor is drawn but has no way up. Furniture positions and heights are estimates. The curved panes are a separate mesh blended over the finished picture.

memorial.js draws the Rotunda and Memorial Hall, and decides the floor height there. Its plan was measured from Yale's [first floor visitor map](https://schwarzman.yale.edu/node/866): sixteen bays around the lobby, three flights of steps up to the curved corridor, and Commons, Woolsey Hall and the plaza passage opening off that corridor. The number of steps, the ceiling heights and the seven steps toward the plaza are estimates.

commons.js draws Commons in the Schwarzman Center. The layout follows Yale's [visitor floor plans](https://schwarzman.yale.edu/node/866) and the finishes follow photographs in [Architectural Record](https://www.architecturalrecord.com/) and [BD+C](https://www.bdcnetwork.com/). The rotunda is in courts.js and Memorial Hall and the servery in halls.js. The engraved names are plain lines, not real names. The servery's fittings and the far end of the room are estimates. The Poorvu Center in smlrooms.js follows photographs from [the center](https://poorvucenter.yale.edu/spaces) and [Newman Architects](https://www.newmanarchitects.com/). The lower level, the Presidents' Room and the Dome are not modelled.

sciencecommons.js lays out these rooms and decides where you can stand on each level. Its positions were measured from the architects' [first floor plan](https://www.archdaily.com/952876/yale-science-building-pelli-clarke-pelli-architects/5fcef30a63c017fc51000285-yale-science-building-pelli-clarke-pelli-architects-first-floor-plan), which covers Kline's ground floor and the café. hillKline.js draws the tower's facade and ground floor, steep.js the café, marsh.js the concourse and lecture hall. Finishes follow photographs by [Pelli Clarke & Partners](https://pcparch.com/work/yale-science-building), [Yale Capital Projects](https://capitalprojects.yale.edu/project/kline-tower-renovation) and the [University Registrar](https://registrar.yale.edu/ysb-marsh).

The café's long islands, square tables, stools and armchairs follow two photographs from the project owner. The architects' axonometric drawing shows one straight flight from the concourse up to the café, with its foot toward the lecture hall. The outside follows the architects' and Yale's photographs: a red brick base with a wide window in every bay, metal and glass above, and a low east wing with a roof garden. No plan of the other levels was found. The use of Kline's side rooms, the café's upper level, the concourse and Marsh's slope and heights are estimates. The game's hall seats 401 people. The registrar lists 483.

The Yale Science Building study gallery, the Sterling Chemistry corridor and Kroon Hall's stairs and vaulted commons are interpretations of selected public spaces with estimated dimensions.

Build from this folder with `sh bundle.sh && python3 campus_build.py && python3 package_web.py && python3 package_science.py`. Run `node test-hilldoors.cjs` for the other halls and `node test-steep.cjs` for one walk from Kline Tower through the café, up one stair and down the other, down to the concourse and Marsh.

## Beinecke mezzanine

Search for Gutenberg Bible on the map to arrive outside the revolving door. Press F or tap the prompt. The right-hand stairs are the shortest route. At the top, turn left and approach the brass-edged case. F or the on-screen button opens the illustrated spread. The opposite stair and both side galleries are also walkable. The camera follows behind you, and V switches to first person.

The model interprets the reference photograph. It uses estimated stair and case dimensions. The game illustrates an open book, without reproducing a specific folio. Yale exhibition reference https://beinecke.library.yale.edu/beinecke/exhibitions-beinecke-library

Run node test-mezzanine.cjs to check both routes, the level of each side balcony, the close-up and the return through the revolving door.

## Harkness and the retail streets

harkness.js draws the tower from photographs and from the published records of its sculpture by Lee Lawrie (https://leelawrie.com/works/harkness-tower) and its history (https://historicbuildingsct.com/harkness-memorial-tower-1917/). The full height of 216 feet is documented. The heights of the stages in between are read off photographs, so they are estimates, and the sixteen figures are stylized rather than likenesses.

stonecarving.js holds the parts it is made of, for use on other buildings: blocks with cut edges, molded ledges, window tracery, pinnacles with leaves, robed figures under canopies, pierced parapets, gargoyles and wall lanterns. A `wallLantern()` also joins `wallLamps`, so it lights the wall beside it after dark.

Open Map and choose Harkness Tower in walk mode. F opens the tower entrance. W and S move on the spiral, with Shift for a quicker climb. At the top, tap a note or press 1–8 to play it. F plays the next note of a short phrase. X or Exit tower returns to the entrance. On touchscreens use the joystick. The 224 steps, separate interior and eight synthesized carillon notes are an interpretation for the game.

Search for clocks to view the six faces on Harkness Tower and the High Street bridge at the Art Gallery. The clock hands use New Haven civil time from the device clock. Choose Shops at Yale on the map for 60 storefronts on Broadway, York, Elm and Chapel streets. Each sits at the address given in the Shops at Yale directory (theshopsatyale.com/listings) or OpenStreetMap. Shops are exterior scenes.

broadway.js models the Broadway fronts one at a time: sweetgreen's rounded brick corner, lululemon, J.Crew, Paper Source, Urban Outfitters, bluemercury, the D.W. Flint building with Blue Jay Cleaners and Bobbi's, Campus Customs, Apple and The Yale Bookstore. Their shapes follow photographs and the New Haven Building Archive's descriptions (nhba.yale.edu). Heights, window counts and which brick front belongs to Paper Source or J.Crew are estimates. Signs use plain lettering. Displays and shoppers are illustrative.

chapel.js gives fifteen Chapel Street buildings their own fronts, among them the Townsend block, the Union League Cafe, Warner Hall, the Yale Repertory Theatre, the Duncan and the Study. Their floors, materials and dates follow the National Register form for the Chapel Street Historic District (84001123), OpenStreetMap and visitor photographs. Window counts, trim sizes and colors are estimates where a photograph did not settle them.

The 2,210 Neighborhood footprints in building-coverage.csv have additional geometry. Each of 228 named records has its own edge and style selection. For the remaining 1,982 records, the design is generated from the map data using frontage, material, scale and geometry. Small details are culled at a distance. The CSV counts only the added facade layer, excluding the earlier building pass, store displays and the carillon.

Build with bash bundle.sh, python3 campus_build.py and python3 package_web.py. Open Yale-Vista.html for offline play. Run node test-liveclocks.cjs, node test-belfry.cjs and node test-detail.cjs for clock, carillon, store and building checks. The audio test uses a Web Audio mock.

## The Tomb

Search Skull and Bones, 322 or haunted in the map. The High Street portal opens with F. Enter on foot for an automatic first-person view. Walk the runner to the altar, then leave the way you came. The three encounters reset on exit.

This is a fictional haunted room created for the game. It uses the exterior footprint and invented interior architecture, procedurally modeled skulls, and synthesized Web Audio effects. No additional network requests are required.

Run bash bundle.sh and python3 campus_build.py before node test-tomb.cjs. The test covers fast travel, closed-door collision, the walk to the altar, three encounters, a repeat visit and the return to High Street.

## Cross Campus update

Search WLH or SML on the map. William L. Harkness Hall has a custom exterior on the mapped 16-point polygon. Its doors are decorative. Dimensions of trim and roofs are estimates. Reference photographs include the Yale Reflections High Street view, Wikimedia Commons image 54105136782 and the Bridge and Tunnel Club winter photograph of Harkness Hall. No photographs are embedded.

Build with bash bundle.sh then python3 campus_build.py. Run node test-cross.cjs for geometry, stair edge and map checks, node test-libraries.cjs for routes and python3 package_web.py for the web release.

## Old Campus and the fourteen colleges

Open Yale-Vista.html offline. Search the map for Noah Porter Gate, Daniels Gate, Miller Gate, High Street Gate or Linsly-Chittenden Gate. Walk to a gate and press F. These gates start closed like the residential gates. Phelps remains available on College Street. The west and north fences and ironwork are modeled from mapped paths and footprints. The southern High Street opening uses a descriptive name. The layout is approximate.

Yale describes Noah Porter Gate as 30 feet wide and 20 feet high with brick piers. See https://your.yale.edu/youryale/2025-03-31-forged-in-time and the Old Campus plan at https://yale2026.yale.edu/wp-content/uploads/2026/05/PSV14103-2026-Commencement-Program_SINGLE.pdf#page=6 .

The finer Science Hill samples fade into the map-wide survey within 40 m of their edge. Raw imported elevation grids bypass this correction.

The college modules (see The residential colleges above) draw all 14 colleges. Courtyard furnishings, windows and ornament are interpretations. They do not provide new interiors or separate roof collision surfaces. See https://ezrastiles.yale.edu/spaces/courtyard , https://berkeley.yale.edu/college-resources/facilities-and-room-reservations , https://timothydwight.yale.edu/about/early-history , https://yalealumnimagazine.org/articles/4607-the-new-college-try , https://branford.yale.edu/about/history and https://saybrook.yale.edu/about-saybrook/courtyards .

Run bash bundle.sh and python3 campus_build.py. Run node test-perimeter.cjs to check the fence ends, Watson slopes and all college additions. The full door and route tests are test-detail.cjs and test-gates.cjs.

# Yale Simulator

Open **Yale-Vista.html** in a recent desktop browser with WebGL 2. The simulator has no package dependencies or API keys. Open World data from the title screen or the help menu to check map coverage and switch aerial imagery on or off.

WASD moves. Press Space to jump on foot. Drag to look or use the arrow keys. Switch modes with 1, 2 and 3. On a bike, A/D steer, W pedals, S reverses and Space brakes. Hold Shift for a speed boost. Use E/Q to rise and descend. V changes perspective on the ground. Scroll for camera distance. M opens fast travel and the campus tour. L toggles landmark labels. Escape opens or closes controls. The tour timer includes menu time.

Open Character to change sweatshirt, skin and hair colors or toggle the daypack. The player has a separate articulated mesh for walking, flight and riding. Nearby pedestrians retain the lighter model. Run node test-davenport.cjs to check the continuous Davenport route, column clearance and character poses.

## Doors and gates

All 32 interactive entrances start closed. Phelps Gate, the 18 main college gates, four courtyard connections, two Sterling entrances, east Beinecke entrance, both Bass pavilions, the Commons and Woolsey Hall doors and both Rotunda ends have independent state. Approach from either side, then press **F** or tap the prompt. Press again to close after stepping clear of the swing. Open entrances stay open for the session. Reloading closes them. The number 3 selects flight. Exterior-only buildings have decorative doors. Ordinary covered paths remain open.

## Building details

The CSV in this archive lists every source building record in map order. A single building may comprise several records. The 137 records with dedicated model or district treatments include 30 residential college sections and earlier landmark models. Some landmark changes concern lighting and textures only. The other 2,238 records use geometry and material rules that consider each footprint, height, name and roof color where available. A blank name means that the map did not provide one. The CSV describes the main material, which can differ from the material on a particular wing.

- Look for the curved roof of Ingalls Rink, Kroon Hall's glass and timber, the Old Campus dormers and the Berkeley courtyard railings. Click the clock to check local time and weather.
- Window patterns, simulated reflections, dormers, roof equipment and glass lighting are artistic estimates. The models use procedural textures and the supplied map. They are unsuitable for measuring architecture or determining real access.
- Run `node test-detail.cjs` after building to regenerate building-coverage.csv and verify mesh coordinates, coverage and entrance controls. Additional reference links appear in the district modules. Residential styles draw on the [Yale College viewbook](https://bulletin.yale.edu/sites/default/files/viewbook-2024-2025.pdf#page=12).

## Residential college gates

Press **M**, select **College gates**, then choose a numbered marker or a name. Approach with **W**, press **F** when prompted, then walk through. On a touch screen, push the movement control forward. You can also search by college name or abbreviation such as JE, TD or BF. If you select a gate while flying, you arrive on foot.

The 14 colleges have 18 marked entrances. Search for Davenport to choose the York Street arch, Lower courtyard passage or Park Street gate. The walk follows OSM ways 979759989, 215319824 and 215319826. The rear gate shifts about 1.4 m to clear the corner. The column dimensions, roof details and furniture positions are estimates based on the [Davenport photographs](https://davenport.yale.edu/about/photos-davenport-college) and [Yale Alumni courtyard view](https://alumni.yale.edu/sites/default/files/inline-images/Davenport-_-Courtesy-of-Davenport-College_0.jpg). Berkeley has separate Cross Campus gates for North and South, with railings joining the building wings. The two Elm Street archways follow the mapped South passages. Berkeley gate shapes, fence lines, clearances and several other colleges' entrance positions are estimated. This is an independent game model. It does not describe real access policies.

The gates replace ten generic covered passages and add openings at Branford, Davenport, Pierson and Trumbull. Morse has no gate: its walk passes between low rubble walls. Four side passages connect enclosed courts at Davenport and Pauli Murray.

## Libraries and Humanities Quadrangle

Press M and search for Bass North or Bass South. Press F at either pavilion and walk down. Turn toward the middle of Cross Campus at the foot of the steps. Continue past the reading room for the other exit. The underground floor and north door position are estimates. The south doorway follows OSM entrance 7502344062. The interior has two levels and a tunnel to Sterling.

bassroom.js holds the rooms of Bass Library: the vaulted tunnel from Sterling, the frieze lobby, the lounge between two sunken courts, the Library Services desk, the 2019 study area, the Thain café and the lower level with its leather lounge, study rooms, group rooms and stacks. The rooms follow photographs published by [Yale Library](https://library.yale.edu/bass), [Yale News](https://news.yale.edu/2019/10/04/renovated-bass-library-gateway-research-and-learning) and the [architects of the 2007 renovation](https://hbra-arch.com/projects/library/library_basslibrary_yaleuniversity.html). No floor plan is published, so room sizes and the lower level's arrangement are estimates. Check with `node test-bass.cjs`.

Search for "secret societies" to visit seven exteriors. On High Street the arch under the gallery now clears both lanes. The gallery clocks show Eastern time at scene creation. College details and masonry finishes are architectural interpretations.

Choose walking mode with 1, press M, and search for SML or Beinecke. Walk forward and press F near a door to open it. V changes to first person. The two doors at Sterling open into a six-bay vaulted nave with a circulation desk, lanterns and a stylized mural. At Beinecke, walk around the book tower and display cases on the ground floor. Sterling's side rooms, the upper gallery at Beinecke and the stacks are scenery. The interiors are artistic interpretations of the main spaces. Search HQ for the York Street entrance and Swensen Tower. HQ is exterior only.

- [Beinecke history and architecture](https://beinecke.library.yale.edu/beinecke/about-us/history-and-architecture) and [HQ stone heads](https://whc.yale.edu/from-quadrangle/stone-heads-320-york) informed the buildings.
- [Building Stone, spring 2006, pp. 28–32](https://www.naturalstoneinstitute.org/default/assets/file/bsm/2006/2006_bsi_spring.pdf#page=30) describes the granite plaza, 52-inch pavers and veined marble façade. The plaza outline is estimated from surrounding buildings. Sterling's stone pattern is illustrative and follows the paved map polygons.

## Yale 30-Day Map Challenge

The playable HTML includes yale.json, terrain.json and roof-colours.json. Campus data loads automatically with no Internet connection. Press **M** to search 419 places. Select a result to travel there. World data shows the current layers and offers optional online imagery. Campus map updates and manual JSON imports last for the session.

The map includes 2,375 building records, 2,431 roads and paths, 691 surface areas, 551 crossings and 9,053 tree records. The renderer uses custom models for Beinecke Library, Humanities Quadrangle, Swensen Tower, Harkness Tower, Sterling Memorial Library, Payne Whitney Gymnasium, Kline Tower, the Schwarzman Center with adjoining Woolsey Hall, and the Yale Science Building with Steep Café and the Bass connector. Other buildings have approximate façades, roof shapes, path widths, tree heights and passage dimensions. It thins trees for visibility and models openings along 71 covered paths. The School of Medicine marker and neighborhoods outside the supplied map are illustrative.

The map covers about 1.67 × 2.60 km of the 3.6 km square world. Its origin is 41.309406° N, 72.929483° W. The original uploaded terrain grid is flat in the center. The default view uses [CT ECO Statewide2023 LiDAR](https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer/getSamples) from the Connecticut GIS Office, CT DEEP and UConn CLEAR. In survey.js, 225 samples on a 30 m grid and a 17-point profile at approximately 10 m intervals are stored in centimeters. The sample coordinates use longitude −72.929483 + x/83619 and latitude 41.309406 − z/111080. The eastward profile drops from 13.52 m to 11.00 m. A 5 m mesh interpolates the samples, bridges two isolated depressions and levels the library floors. Outside this district wideground.js holds the same survey for the whole 3.6 km square on a 20 m lattice, smoothed over about ten metres, so highway cuttings are gentle dips. hillground.js holds Science Hill on a 5 m lattice, with the pits of the Kline Tower building site filled in. World data can switch back to the unmodified grid. These heights are for visualization.

## Schwarzman Center and Science Hill

Press **M** and type **YSC**, **Commons**, **Rotunda**, **YSB** or **YSB Pavilion**. Choose **1** before opening the map for the walking view, or **3** for a flyover. At Schwarzman, use F at the arched entrance on the right of the colonnade and at the far exit of the Rotunda. Switch to first person with **V** and drag upward to look at the oculus.

- The [Schwarzman Center plans](https://schwarzman.yale.edu/floor-plans-360deg-photos), [exterior reference](https://schwarzman.yale.edu/exterior-spaces) and [Rotunda description](https://schwarzman.yale.edu/rotunda) inform the Commons arcade and through-route. The mapped main roof is 19.8 m high. The dome rises to the 31.9 m place height. The adjoining Woolsey Hall uses its 22.4 m envelope. Room layout, ceiling, lighting and ornament are illustrative. The Rotunda, arcade, Commons, Woolsey main floor and concert stage are walkable. Upper galleries are scenery.

Press M and search for “Inside” to visit either oak doorway from the Rotunda. F opens the door. In Commons, turn slightly right beyond the entry gallery for the center aisle. In Woolsey, take either aisle and the steps at its end to reach the stage. V toggles first person.

The eight chandeliers and exposed trusses follow [Yale’s renovation account](https://schwarzman.yale.edu/news/robert-am-stern-returns-his-alma-mater-transform-iconic-buildings-new-social-hub). The organ, galleries and ceiling use the [Yale concert photograph](https://ism.yale.edu/sites/default/files/2023-10/2022Fall.pdf#page=11) as a visual reference. The floor plans, furniture counts and connections to Memorial Hall are game approximations. Run node test-halls.cjs to verify the walkable routes.
- The [architects’ description](https://www.gooood.cn/yale-science-building-by-pelli-clarke-pelli-architects.htm), [Yale News](https://news.yale.edu/2019/10/30/yale-science-building-opens-signaling-new-era-science-hill) and [curtain wall fabricator](https://www.unitedarchitectural.com/portfolio-posts/yale-university-science-building-new-haven-ct/) inform the seven floors, glass pavilion, copper-colored piers, sunshades and rooftop greenhouse. The three polygon heights are 30.6 m for the main building, 12.1 m for the pavilion and 22.9 m for the Bass connector. The greenhouse ridge reaches the 35.8 m place height. Roof equipment, glazing, entrance placement and greenhouse dimensions are visual approximations.
- The original geometry and roof color files remain unchanged. The new geometry and walkable corridor are in courts.js.

## Payne Whitney Gymnasium
gymnasium.js draws the gymnasium and Ray Tompkins House beside it. Proportions were read from photographs by the [Yale Visitor Center](https://visitorcenter.yale.edu/node/15) and [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Payne_Whitney_Gymnasium), the tower's window tracery from [Femenella & Associates](https://femenellaassociates.com/index.php/portfolio-4/payne-whitney-gymnasium). The stepped tower, the entrances and Ray Tompkins House follow [Architectural Record, February 1933](https://www.usmodernist.org/AR/AR-1933-02.pdf#page=28). No photograph is used in the game. This model keeps the mapped tower height, which differs from the Visitor Center's figure. The map gives the tower a wider front than the photographs show, so it is turned to 20 by 24.9 m and centered between the two entrance pavilions. The rear walls and the back of Ray Tompkins House are estimates.

## Woolsey Hall
woolsey.js draws the concert hall and decides where the floor climbs to the stage. The great arch with its latticed panels, the gilded organ case and the hanging lanterns follow two photographs from Sasha. The painted vault, the galleries and the stage front follow two views on [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Woolsey_Hall). No photograph is used in the game. The vault paintings are simplified, and the rear wall, the upper rear balcony and all measurements are estimates. Enter from the Rotunda, take either aisle and climb the steps beside the organ console. A student choir rehearses on the risers.

## Other landmark models

Press M and search for Sterling Library, PWG or Kline Tower. Choose the location on foot to see the entrance or press 3 before opening the map for an aerial view. The ground and flight approaches use separate camera positions.

The five parts of these three buildings use the supplied yale.json footprints, interior rings and building heights. The two Sterling polygons have heights of 17 and 45.7 metres, the gym polygons 23.8 and 60.7 metres, and Kline 77 metres. Roof colors come from roof-colours.json. The tops of decorative details can extend above the recorded roof. Facade proportions, ornament, glazing and roof forms are visual estimates. No external 3D models or photographs are needed.

- Sterling's twin portals and glass reference [Yale Library’s architectural exhibition](https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/nave) and [building history](https://library.yale.edu/sterling/history-sterling-memorial-library).
- Kline uses the stepped twelve-sided footprint and rounded brick piers, recessed glass and panoramic upper storey. References include [Architectural Record, June 1967](https://www.usmodernist.org/AR/AR-1967-06.pdf#page=126) and [Yale Capital Projects](https://capitalprojects.yale.edu/project/kline-tower-renovation).

## Development

Run `node test-libraries.cjs` for the walk-in routes and elevation profile. Run `node test-gates.cjs` after building to simulate walking through all 17 entrances in both directions and check that all 19 enclosed residential court polygons can be reached. Run `python3 package_web.py` for the web ZIP containing index.html. This version bundles the same map and gate geometry as the offline HTML.

Run `bash bundle.sh` and then `python3 campus_build.py` in this directory to rebuild the offline HTML with Node 18+ and Python 3.9+. The intermediate dist/index.html contains the lightweight fallback. The Python script embeds the three included files and only attempts a network download if one is missing.

Run `node test-offline.cjs` to check the complete data, search, movement, covered paths, collisions and terrain toggle using mock graphics and DOM APIs. The same test checks both walking routes, fast travel aliases, camera poses and building geometry. The other tests check the lightweight fallback and sample imports. The tests do not launch a browser.

## Campus Toolkit refinements

The supplied campus-toolkit informed this build. Its MIT license is in CAMPUS-TOOLKIT-LICENSE.txt. The Yale renderer groups 3D tree instances into cells, switches to simpler models at a distance and shades the canopies by face. The ground mesh and collision height use the same triangles. Buildings sit on median-height foundations, and the camera eases back after clearing a wall. The materials include stone trim, sash windows, patterned paving and grass variation.

Use `node test-gates.cjs` to check entry, exit, courtyard connectivity, movement and terrain. Run `python3 package_web.py` to rebuild the web archive. Extract the web archive at the root of a static site that serves index.html.

With `?inspect=1` in the URL, the browser console exposes `toolkit.info`, `toolkit.gate("JE")`, `toolkit.step(2)`, `toolkit.snap("gate")` and `toolkit.bench(30)`. These diagnostics stay local. Benchmarks depend on the browser and device.

## Sources and credits

- [Yale 30-Day Map Challenge](https://yale-30-day-map-challenge.vercel.app/campus). Geographic data © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The landmark subset and adapted OSM data retain this license.
- Campus trees from [Yale University Facilities](https://facilities.yale.edu/), 2019–20. Street trees from [Urban Resources Initiative](https://uri.yale.edu/maps/street-tree-inventory-map) and the City of New Haven.

- Yale campus map, 2025–26 bulletin, pages 84–85. https://bulletin.yale.edu/sites/default/files/institute-of-sacred-music-2025-2026.pdf#page=85
- Vector data © OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright via OpenFreeMap https://openfreemap.org/ and OpenMapTiles https://openmaptiles.org/
- CT State GIS Office, 2023 aerial imagery and LiDAR. CT ECO, UConn and CT DEEP. https://maps.cteco.uconn.edu/map-services/
- Architectural references from the Yale Visitor Center https://visitorcenter.yale.edu/tours/architecture-of-yale and Harkness Tower, Michael Fleischhacker https://commons.wikimedia.org/wiki/File:HarknessTower.JPG
- This independent work is unaffiliated with Yale University.

## Vista update

Press 3 for the new chase camera. W/A/S/D steer, E rises, Q descends and Shift boosts. R refreshes current New Haven weather from Open-Meteo (https://open-meteo.com/). This is modeled weather for campus, polled every 15 minutes. The app keeps a recent reading during a connection failure, then defaults to clear. No location permission is needed. Time of day follows New Haven automatically.

This version adds cached sun shadows, textured trees, dimensional facade trim and illustrative furnishings. The Sterling portal was modeled with reference to https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/nave and https://images.squarespace-cdn.com/content/v1/50f701a8e4b0198c77baf9e9/1372729550709-ZJMUMHHEGPWUPJWEMBP7/YaleSterlingLibrary.jpg . The sculpture, elevations and side wings are approximations.

After rebuilding, run python3 package_web.py for the static web ZIP. Extract the ZIP to a clean folder to deploy. Run node test-weather.cjs for weather states and offline fallback.

## College materials revision

The residential colleges now have their own stone, brick and slate (rescoWalls and rescoSlates in resco.js). Old Campus, the medical district, Science Hill, civic and residential finishes are keyed by building. Parking decks and greenhouse models have separate bay patterns. The ledger lists all mapped footprints, including 2,220 neighborhood records with procedural details. It does not imply individual photographic verification. College references include https://www.ramsa.com/expertise/project/yale-residential-colleges and https://www.docomomo-us.org/register/samuel-f-b-morse-and-ezra-stiles-colleges-yale-university .

## Drive update

Move close to any traffic car on foot and use F or the on-screen prompt to take over. W accelerates, S slows then reverses, A/D steer, Space brakes straight or initiates a drift while turning above 25 km/h, and F exits. The touch joystick handles throttle and steering. On the minimap, mint rectangles are parked vehicles and cream rectangles are traffic. The full map leaves vehicles out. Entering a car ends a timed tour. Fast travel or a mode switch leaves the car behind. The traffic uses mapped street lines and simplified lane offsets and junctions. It is fictional traffic, with no live traffic feed or signal timing.

Search Elm Street on the map for a sidewalk view of occasional motorcycle wheelies. Orange dots on the minimap mark motorcycles. Approach on foot and press F to pull a rider off or mount a parked motorcycle. Use W to accelerate, S to brake and A/D to lean. Hold Space above 15 km/h to lift the front wheel. Release Space to settle back down. Touch players can hold Wheelie while using the joystick. F parks and dismounts. Run node test-motor.cjs to check the handoff and wheelies. The road detail layer adds local asphalt grain, lane paint, grates and crossing stripes. Run node test-drift.cjs for grip recovery and Elm Street tests.

Run node test-drive.cjs after rebuilding for takeover, driving, exiting and travel tests.

## Motion update

Switch from flight (3) to walking (1) for a gravity-driven descent, arm spread and bent-knee landing. Over a roof the pilot first drifts toward an available landing point. Bike mode (2) summons a rolling bicycle and mounts the rider. Press F beside an occupied traffic car to see the driver-side door open, the avatar pull the driver out and the driver walk clear. Control resumes after the door closes. Parked cars (shortcut 4) are unoccupied and can be entered immediately. Run node test-transitions.cjs to check timing, geometry and interrupted sequences.

## Local time

The clock uses America/New_York and automatically observes daylight saving time. Sun position follows the current UTC minute, approximate solar declination and equation of time at 41.31 N, 72.93 W. The weather feed and solar calculation are independent so the clock and lighting continue offline. Keep your system clock accurate. Shadows are shortened close to the horizon and window lighting is simulated. Run node test-clock.cjs and node test-weather.cjs after rebuilding.

Solar calculation reference https://gml.noaa.gov/grad/solcalc/solareqns.PDF

## Impacts

Contact with a trunk or lamppost breaks it in the direction of motion. Shards and the fallen object clear after the animation. The prop stays down until a world rebuild or reload. Collision shapes approximate the main trunk and shaft, excluding foliage and banners. Baked ground shading may remain. When hit, nearby pedestrians follow a speed-dependent arc, bounce and regain their footing. Impact detection follows the player on foot, by bike, during low flight and in a driven car. Ambient traffic does not demolish objects. Run node test-impacts.cjs to test collision detection and recovery.

## Collision revision

Contact is checked across the whole movement segment. Broken trunks and post bases remain visible after the fall. The latest 180 break points remain in the scene until the map is rebuilt. Fast hits trigger an airborne tumble, and pedestrians can react again after standing up. Test with node test-impacts.cjs and node test-route.cjs.

## Rooftop walking

Press 3 to fly above a building. Press 1 to descend to the surface under you, then walk with WASD or jump with Space. Step off a ledge to fall to a lower roof or the ground. Press 3 to resume flying. In the map (M), search for roof to jump to one of six landmark approaches. Biking remains at street level.

Roof support is sampled from the modeled surfaces during world generation. Near-vertical geometry, thin decorative elements and spire tips are excluded. Ground-level collision still allows the original street passages, courtyards and library interiors. Run node test-roofs.cjs after rebuilding.


## Walkable steps, SSS and Phelps Gate

Open the map with M. Search for stairs, SSS or Phelps Gate. Approach Phelps from either direction and press F to swing both iron leaves. The passage centerline joins the two façade midpoints. The inner vault, stone floor and entry collision share that axis.

The stair layer uses 133 highway=steps ways in the campus and surrounding New Haven area. © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright. The extract covers 41.3009 to 41.3244 north, 72.9371 to 72.9169 west. Elevations use the CT ECO Statewide 2023 lidar DEM from CT DEEP and UConn CLEAR. The Science Hill grid includes 1,476 elevation samples on a 10 m lattice. The signed difference between endpoint samples is an approximation, especially around building walls. The local model blends those differences into the existing terrain and limits implausible riser heights. Source start and end follow OSM order. Model coordinates run uphill. Each curved way may have several segments. Widths, landings and handrails are interpretations. Only 14 mapped ways specify a step count. The two Sterling flights use six estimated treads each. Ground samples cannot establish exact dimensions or identify every staircase.

The additional Hewitt stair leads to a modeled lower landing with a closed decorative doorway. The downstairs rooms are outside the model. The reference is https://schwarzman.yale.edu/exterior-spaces . The SSS masonry, window groupings, gables and arch details are an interpretation of restoration photos at https://www.superstructures.com/projects/yale-university-sheffield-sterling-strathcona-hall/ .

The source snapshot includes stair-data.js. To refresh it from public services, run python3 stair_data.py. Run node stair-report.cjs to write Yale-Stairways.csv. Rebuild the main game and run node test-steps.cjs for stair and gate checks.

## Campus Life update

Use M on the Landmarks tab and search for Dan, McInnis, Lewis, bench, war memorial, pit, or Skull and Bones. Handsome Dan and the roommates pick random destinations on a connected graph of mapped paths and derived sidewalks. F interacts on foot. Walk or press F to stand up. Space jumps and Shift + Space adds height. Land on low props including benches and the rim of the sunken garden. Character lets you switch avatar models.

The Tomb and underground story are fictional. The copper seal near the back right opens a passage. Use F again to descend, then return to the stairhead to leave. The lower level uses a separate rendering layer. The plaza and inferred sidewalks use estimated dimensions. The two administrators are stylized models based on the supplied reference portraits.

Run bash bundle.sh, python3 campus_build.py and python3 package_web.py in order. Run node test-life.cjs and node test-tomb.cjs from this directory for interaction and encounter checks.

## Plaza sightlines

The Women’s Table is on the left of the approach to Sterling from Cross Campus. The curved stair is on the Woolsey side, to the right when facing the Schwarzman rotunda from Hewitt. These positions are estimates based on the requested sightlines. The surface opening follows the stair center. Run node test-game.cjs to check the offsets and node test-steps.cjs to walk both ways.
The Ledyard Flagstaff is now 12 m from the war memorial, measured center to center, with a clear pedestrian gap.

## Vercel Web Analytics
Deploy the contents of Yale-Analytics-Web.zip together. Keep the Vercel build command node analytics.cjs and output directory public. This resolves the project's Web Analytics script from Vercel's build configuration. The standalone offline HTML does not include the analytics snippet. No custom player events are sent.

## Plaza walks
Search for "HQ path" to visit the Wall Street parapet or "Plaza steps" to approach the three shallow steps from the flagstaff. The paths use the embedded campus map. Wall and stair dimensions are estimates from reference photos. Run node test-plaza.cjs and node test-steps.cjs after rebuilding.

## Campus challenges
Press J or tap Challenges to start, pause or resume the eight challenges. Flying and arbitrary map travel are disabled while active. Colored markers show moving characters. Selecting a name tracks them without moving the player. Interact with F or the on-screen prompt. The carillon accepts number keys and touch input. Progress is stored in localStorage under yaleSixV1. Start over clears only this challenge set. Run node test-challenges.cjs after rebuilding.

The eight challenges now unlock in sequence. Only the current step earns credit. Select any completed step with “Read clue” to see its clue again. Existing saves retain their completion bits. If a later step was completed before an earlier one, the trail resumes at the earliest gap and skips earned steps when reached.

## Museum and Davenport update

Search Davenport dining hall or Davenport common room. dcrooms.js and dcfurnish.js build a servery by York Street, then the vaulted Dining Hall, a stair hall with the door to the court, then the Common Room toward the Lower Court, from photographs supplied by the project owner and the college's [own description](https://davenport.yale.edu/about/general-information). Its placement follows the Yale Library plan (https://onlineexhibits.library.yale.edu/s/-we-thought-of-ourselves-as-architects-coeducation-and-the-yale-campus/media/15897) and court imagery at https://nhba.yale.edu/building?id=678. The project owner gave the order of the rooms. Rooms are measured from the Lower Court end (`dcTurn` minus the distance from York Street), and the Common Room narrows where the wing steps back. The walls between the rooms, the servery and the table count are inferred, and the portraits show nobody real.

SSS stands at the corner of Prospect and Grove Streets. Its section below lists the sources and what is estimated.

At challenge seven, enter the Peabody gallery. F starts a real-time battle. WASD moves, F or a click strikes, Shift rolls and Space jumps. Three strikes make a combo, a strike in the air slams, and a roll at the last moment sets up a stronger counter. Red floor marks show where the T. rex will attack. It gets angrier at half health. Escape leaves. Touch controls are on screen. A previous completed save can replay the fight. The music button remembers the setting on this device.

After building, run node test-steps.cjs, node test-davenport.cjs, node test-challenges.cjs and node test-music.cjs. Package with python3 package_web.py and python3 package_museum.py.

## Davenport's rooms

Inside Davenport the view is first person and the earlier view returns outside (`davenportView` in player.js); V changes it at any time.

dcplans.js holds six floors of Davenport, redrawn by hand as straight-walled rooms from the college's housing plans, which the project owner supplied: walls, doorways, windows, closets, fireplaces, bathroom fixtures, stairs and the kind of each room. Entries B to H, J to L and N lead into them from outside, and A and I only join floors inside, and davenporthouse.js draws the floors and lets the player climb the stairs. Furniture, colors, heights and wall finishes are estimates after photographs of student rooms that the project owner supplied, and some doorways are drawn wider than on the plan so that a person fits through. Furniture is placed so that it leaves a way between the doors of a room and keeps tall pieces away from windows. Room numbers and the private residences are left out, and the plans themselves are not published. The public rooms keep the order of the plan, fitted to the length of the building in the game. Each floor is built the first time somebody visits it. Run node test-dchouse.cjs (it walks to every room, climbs a stair and checks that only a door leads outside) and node test-dcentries.cjs.

## Davenport's alley, library and lower level

davenportalley.js builds the raised terrace along the Pierson boundary, a story above the Upper Court, with curved stairs up on both sides, the round porch at the top and the dark green door beneath, after photographs supplied by the project owner. The outline, the stairs (OSM ways 215319827 and 215319829) and the ground come from OpenStreetMap survey data, and entries E and J from the 2005 [plan of the college](https://onlineexhibits.library.yale.edu/s/-we-thought-of-ourselves-as-architects-coeducation-and-the-yale-campus/item/15896). The other letters are estimates. davenportarch.js draws the three open brownstone arches between the courts.

dcentries.js puts a stair hall behind every lettered door. A door opens as somebody walks up to it, the wall there is cut away in the shader, and F inside enters a suite. Entry H joins the porch and the green door by an inside stair. The halls are inventions. Run node test-dcentries.cjs.

dcbelow.js lays out the Spitzer Library and the rooms under the courts, and dcbelowrooms.js draws them. The list of rooms follows the college's [facilities page](https://davenport.yale.edu/about/dport-facilities). Finishes and furniture follow the architects' [project photographs](https://architypereview.com/project/pierson-and-davenport-colleges-yale-university-2/). No plan of this level is published, so where each room lies, its size and the corridors between them are estimates, and the innovation and pottery studios are furnished by guesswork. Two doors open off the passage between the courts and one off the York Street arch. Search Spitzer Library, The Dive, Theater, Basketball Court, Innovation Studio or Pottery Studio to go straight there, and press L inside for a map.

dorms.js draws the suites from photographs supplied by the project owner.

Run node test-dcbelow.cjs, node test-gates.cjs, node test-davenport.cjs and node test-dorms.cjs.

## Sterling interior

Enter from High Street on foot. Use L or Floor plan for a location marker, numbered directory and highlighted openings. Pass either end of the circulation desk and go through the lobby to the elevators. Press F to select a level. Floor 1 returns to the Nave. The special book remains in the Nave for the challenge.

The ground-floor game plan aligns Yale's August 2025 diagram with the existing metre-scale model. It simplifies the offices, service spaces and boundaries. The stacks use the fifteen destinations in the published call-number guide. The aisles use a shared model and the tier heights, doors and furnishings are estimates. This is a game, not a surveyed building or a navigation guide.

- https://library.yale.edu/sites/default/files/files/SML-letter-aug2025.pdf
- https://www.library.yale.edu/sterling-memorial-library/sterling-stacks-guide
- https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/stacks

After bash bundle.sh and python3 campus_build.py, run node test-sterling.cjs, node test-libraries.cjs and node test-challenges.cjs. To package, run python3 package_web.py and python3 package_sterling.py.

## Sterling and Gilmore revision

Use L inside Sterling. From High Street, walk the nave to the main desk. Starr's two leather doors are at the left end of the crossing. Linonia & Brothers is immediately right of the entrance. For Gilmore, go right at the desk and take the passage toward the Poorvu Center; its door is halfway along on the right, past the periodical room. In free roam search for Gilmore to start inside.

The library's June 2025 floor map guides walls, doors and circulation: https://library.yale.edu/sites/default/files/2026-07/sml-letter-jun2025-color.pdf. The historical rear court became Gilmore. gilmore.js draws it with its mezzanine, stair, balcony and service desk. Heights, furniture counts and the office interiors are estimates, and the stair is longer than on the map so it is not too steep.

https://www.hoadleymartinez.com/yale-music-library
https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/musiclibrary
https://www.yalealumnimagazine.com/uploads/images/13900139/1697804287/IMG_2140.jpeg
https://library.yale.edu/sites/default/files/21-029_yalelibrary_261.jpeg
https://library.yale.edu/news/lb-back-sterling-memorial-librarys-grand-reading-room-reopens

After the normal web build use python3 package_gilmore.py to export the updated files.

## Sterling reading rooms
Enter from High Street with F. The nave leads to the crossing by the main desk, with Starr on the left and Hanke Gallery beside it. For Linonia & Brothers turn right just inside the entrance. The Gates Classroom adjoins its far end.
The library's June 2025 floor map and the historical first-floor plan guide the layout. Dimensions, furniture and original procedural artwork are approximations. Reference material includes
https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/readingrooms
https://news.yale.edu/2018/02/06/history-comes-alive-renovated-manuscripts-and-archives-department
https://news.yale.edu/2024/04/15/five-things-know-about-lb-room
https://www.hoadleymartinez.com/yale-music-library
sterlingrooms.js holds the rooms rebuilt from the library's 1931 floor plan and photographs: the card catalog lounge beside the nave, the exhibit corridor and the exhibition room. It also draws their stone, brick, carpet, drawer and skylight surfaces and the shared chairs. The nave's round banded piers are in nave.js. navefine.js draws everything above them: the timber ceiling, the star vaults, the traceried windows, the carved parapets and the great window over the doors. Sizes that no source gives, such as vault heights and furniture spacing, are estimates. Sources:

- https://onlineexhibits.library.yale.edu/s/architecturalhistorysml (floor plan, nave, reading rooms, exhibit corridor, music library, manuscripts)
- https://www.yalealumnimagazine.com/articles/3976/sterling-memorial-library-restored (nave and lounge)

smlcross.js draws the security desk and its guard just inside the entrance, the crossing beside the main desk, Hanke Gallery, the stair hall, the stack lobby and the passage to the Poorvu Center. smlrooms.js holds shared joinery and the lecture hall, the manuscripts welcome room, the Poorvu Center, the learning commons and the outer passages. northreading.js and southreading.js draw the reading rooms. The stair hall, both passages and the contents of the display cases are estimates. More sources:

- https://www.youtube.com/watch?v=o-k2Vbqp_FM (360-degree tour: the crossing outside Starr, its north arm, Hanke Gallery and High Street; it does not show the music library)
- https://www.apicellabunton.com/?p=1210 and https://library.yale.edu/news/celebrating-new-hanke-exhibition-gallery-sterling-library (Hanke Gallery)
- https://library.yale.edu/visit-and-study/visit-information/host-event-sterling-memorial-library (memorabilia room, lecture hall)
- https://your.yale.edu/youryale/2025-01-13-up-above-the-world-so-high (ceilings)
- https://www.newmanarchitects.com/projects/poorvu-center-for-teaching-and-learning
- https://www.yalealumnimagazine.com/blog_posts/4242-music-to-the-eyes (music library)

After rebuilding, run node test-sterling.cjs, node test-libraries.cjs and node test-challenges.cjs.

## Sheffield-Sterling-Strathcona Hall

strathcona.js draws the hall on its mapped outline: the corner tower, three street porches, gabled wings and the lecture hall's tall windows. No published tower height was found, so all heights are scaled from one photograph. Most of the court side and the north end are estimates. Sources:

- https://buildingsofnewengland.com/tag/clarence-c-zantzinger/
- https://nhfpl.omeka.net/items/show/274 (Grove Street, about 1936)
- https://www.superstructures.com/projects/yale-university-sheffield-sterling-strathcona-hall/
- https://yalealumnimagazine.org/blogs/8-daily-snap/tags/Sterling-Sheffield-Strathcona

## Student life
- G opens the course register. Pick a class to add a gold marker to the map. Get there on foot, press G again and select the course. Four questions per class, with one point per correct answer. The GPA averages each completed course's best attempt. The four fictional courses use a simplified 4.0 scale. Saves are local to the browser and origin.
- U or Visit suite at a residential gate enters an illustrative upstairs suite. Use F near seats, U or X to return. All 14 colleges share a two-bedroom plan with different finishes. These are fictional spaces.
- Fences up to 2.3 m, garden walls and planters can be jumped. walks.js finds their tops and gives a jump that nearly clears one a push over it.
- In Commons or Davenport, F at a counter selects food from a time-dependent menu. Use F at a free seat to eat and again to get up. Meals boost walking and running by 12% for two minutes.
- Finish the eight challenges, then press P on foot or use the challenge panel to switch between the student and Handsome Dan. Resetting challenge progress locks Dan again.
- There's an optional hidden room somewhere in the Sterling stacks. Its discoveries are session-only and independent of the challenge.
- N or Controls toggles the procedural soundscape separately from music. Students change destinations over the New Haven day and react to rain and nearby players.
- Vehicle theft and collisions can trigger a five-star police chase. Break sight to clear wanted stars. An arrest impounds the ride without erasing grades or challenge progress.

Run bash bundle.sh and python3 campus_build.py, then run the test-*.cjs scripts individually with Node. The rendering benchmark in test-student.cjs counts static triangle submissions with and without range culling at the same ten camera views. It does not time hardware rendering. For distribution run python3 package_web.py and python3 package_student.py.

## Four game modes
Choose a mode on the title screen. Use Controls → Game modes to return. Explore allows free flight. Challenge resumes your existing clue trail. Survive Yale starts a separate browser-local run with $100, 4.00 GPA, full food and rest. Use G to manage the semester and take an exam near the marked class. Eat at the existing counters or buy snacks. Enter a college suite with U and use the semester panel to sleep. Work at Old Campus to cover fees. Finish eight exams with at least 2.00 GPA to graduate.
Multiplayer is for two players on the live site. One creates a room and shares a temporary code with a trusted friend. Join within two minutes and stay on the page. Vercel Runtime Cache stores connection setup descriptions temporarily. Movement and race messages go directly between browsers through WebRTC with a public Google STUN service. No camera or microphone. Some networks block direct connections. Traffic, grades, quests and doors stay local. Private interiors and unusual traversal states can hide a partner. Tap Multiplayer to start a race together or leave. 
Run bash bundle.sh, python3 campus_build.py, node test-modes.cjs and python3 package_web.py. For the full distribution run python3 package_modes.py. Deploy the web zip contents at the project root with Vercel functions enabled. Offline HTML supports the three solo modes.

## Public Campus
Choose Multiplayer → Join public room on the hosted game for shared free roam. You appear at Cross Campus with a temporary Eli number. Open Public to view nearby players and leave. Each participant sends numeric position, motion and appearance data to /api/commons. No text chat, personal profiles or peer IP exchange. The public relay caps snapshots at 64 entries and keeps a short-lived regional runtime cache for cross-instance presence. It falls back to slower HTTP updates when WebSockets fail. Busy rooms and network conditions can limit visibility. Nearby 18 avatars render in 3D, with detailed models closest to you. Private two-player races still use invitation codes and WebRTC.
To test, install the dependencies from package.json, then run node test-commons.cjs and node test-relay.cjs. Run node test-public.cjs after bundling the offline model. The live site needs both api/commons.js and api/room.js. Build the archives using python3 package_web.py and python3 package_public.py.

## Hewitt Quadrangle

The steps that wrap around the Schwarzman Center's corner entrance, the curved bench, the staircase, the memorial, the flagstaff and the trees in plaza.js are traced from Esri World Imagery, looked at in December 2026. The red sculpture is an original stand-in, not a copy of the one on the plaza.

## Buildings on slopes

terrain.js decides where a building stands. buildingLevels() puts the ground floor of a neighborhood building at its uphill side and keeps the mapped roof height, unless that would leave less than two storeys above the hill. slopeWall() starts the rows of windows above the ground on the uphill side and carries them on below the entrance level on the downhill side. The colleges shorten or leave out windows that the ground would cover. Buildings with a walk-in interior keep the level of their own entrance.

## Science Hill grounds

hillyard.js draws the lawns, planted terrace, sunken court, seat steps, paths and stairs around Steep. Heights and outlines were measured from CT ECO's 2023 elevation model and orthophoto. The planting, benches and lamps are estimates based on photographs. The main walks are raised slabs, level from side to side, all the way from the foot of the hill to the café plaza (`hillWays`). besideWalk turns every bench along those paths parallel to the pavement, whatever angle the list gives.

## Sterling's York Street entrance

york.js draws the back entrance at 301 York Street and the lobby behind it. Its place comes from the library's June 2025 plan and its look from the photograph at https://poorvucenter.yale.edu/spaces/accessibility-in-the-poorvu-center. The survey puts the landing about 40 cm below the sidewalk, hence the three steps. The carved figures and tracery are simplified, and the windows beyond the portal and the lobby's finishes are estimates. Search for "York Street entrance" to go there, or run node test-york.cjs.

## Classroom buildings

classhalls.js draws the Watson Center, Mason and Dunham Laboratories, Luce Hall, Rosenkranz Hall, the Loria Center and 17 Hillhouse Avenue. Its first lines list the photographs. Heights, roof shapes and wall lines come from CT ECO's 2023 survey and aerials. splitWatson() divides the map's two blocks at 60 Sachem Street into the low glass building, its two pavilions, the commons and the planted court wall, and names 17 Hillhouse Avenue, which the map leaves blank. Estimates: the metal panels of the Watson Center's pavilions, the fronts of Rosenkranz Hall, and every side that no photograph shows.

## President and dean

mapPeople() in ui.js lists who gets a pin on the map: Handsome Dan, the president and the dean. The roommates stay on campus without one.

encounters.js gives each of them a list of places in leaderHaunts. The president's are all on Cross Campus, and the dean's are spread over central campus. They start at a random one, stay for three to six minutes, and walk to the next. During a challenge they stay where they are, and leaderClues() in trail.js names that place in the clues.

## The Yale Challenge

Each of the eight chapters is a short run of tasks, listed in caseTasks in casefile.js with a test for "done" and two hints. The journal, the prompt at the top right and the hints all read that list. Progress inside a chapter is kept in `archive`, next to the choices for the ending, so older saves carry on at the chapter they had reached.

1. The arches in the maze carry one to four lamps each, picked once per game. They open the five rings around the skull.
2. The writing in the Bible's margin is a height map lit by the two sliders. Scratches hide it unless the lamp runs along them. Then a word has to be set in mirror-image type.
3. The president asks for evidence, then walks along the paths (strollStep) and stops when the player falls behind.
4. The dean's form asks about earlier chapters, and one line of his ledger is impossible.
5. Dan digs at three places on the lawn south of the Women's Table (danTrail).
6. The register is plain hunt on four bells, with two rows missing.
7. The T. rex is a bare skeleton until three bones are found and fitted.
8. The seven pieces of evidence give the book's library number, and three of them open its clasps.

`footpaths.js` decides where people can walk. The mapped paths run through pillars, planters and closed gates, so each stretch is checked the first time somebody takes it. Small obstacles get a way around, a path to a front door ends on the doorstep, and a stretch that ends in a wall is left out. It also moves each body: smoothly, with room for others, and with legs and face that follow the movement that really happened. `test-footpaths.cjs` follows everyone in four busy places and counts people in walls, in each other, sliding or spinning.

The president's and the dean's lines are invented and labeled as such.

President McInnis's hair, suit, necklace and earrings follow her official photographs at yale.edu and news.yale.edu. The model stays as stylized as everyone else's.

`wayfind.js` joins all the paths into one network and sends each student to a goal, so nobody paces up and down one stretch. New students join out of sight, and the far side of the player is preferred. `manners.js` holds what people and vehicles owe each other: drivers stop for people in the street, and joggers, riders, dog walkers and tours wait at the lights and move over for whoever comes the other way. When two people meet head-on, each keeps to their own right.

### Cenotaph and rotunda entrance

cenotaph.js draws the First World War memorial and the plaza entrance of the rotunda from photographs by the project owner. Sizes are estimates, and the side of the memorial toward the colonnade is a guess. The doors are solid, and the curved bench ends 4 m short of the line to them.

### Seats

prop(..., true) in walks.js registers a seat. Whoever sits there looks toward (s,-c), so the back must be on the other side. test-seats.cjs checks this against the drawn geometry, outdoors and in every room.

## Woodbridge Hall

woodbridge.js draws the building (Howells & Stokes, 1901) from a photograph of its front by the project owner and from https://nhba.yale.edu/building?id=342: Indiana limestone, two floors over a basement, paired pilasters, a balcony over an arched window, founders' names under the cornice and a railing around the roof. The sides, the back and the order of the founders' names are estimates.

## College, Prospect and Grove Streets

The three streets don't line up at this light, so signals.js gives each a green of its own (splitJunctions) and people a fourth, in which every car waits. walks.js leads people over the four crosswalks there. test-signals.cjs checks both.

## One campus in multiplayer
`sharedcampus.js` lets everybody in a private or public room see the same people, cars, stoplights, shuttles and police. One page at a time leads: it runs the campus around all players and sends it ten times a second in a short text; the others follow, gliding between messages. The page that has been leading longest keeps the lead. When it leaves, stalls, goes indoors or is too slow, the next one carries on from where things stand. Every player reports their own police cars, the vehicle they drive and one-off events such as a knock or a crash. The public server (`api/commons.js`) passes the text on after checking its form and length. `carpool.js` adds rides in a friend's car (F beside it), and makes players easy to spot: a color each, a ring at their feet and a name tag that moves to the edge of the screen when they are out of view.

Veo scooters go 36 km/h, or 52 km/h with Shift. Nobody can fly while the police are after them. Tests: `test-shared.cjs`, `test-relay.cjs`, `test-police.cjs`.

## Buildings over streets
`overpass.js` opens the streets that the map's outlines used to block. The Temple Street Garage stands on columns over George Street, after a photograph by the project owner. Gateway college, the Anlyan Center, the Yale Physicians Building and the Hunter Building keep their crossings as raised glass bridges, whose fronts are simplified. The pink footbridge over George Street is not on the map and was placed by eye from a second photograph. `test-overpass.cjs` checks every traffic lane in town for walls.

## Becton Center

becton.js draws Marcel Breuer's building on Prospect Street from a photograph by the project owner: tapered piers, a walkway open to the street under the building, and deep precast panels with a fin between each pair of windows. The outline and the path under the building come from the map. Heights, the ground floor behind the walkway and the back are estimates. The photograph is not part of the game.

## Trees, light and the hills

treeforms.js grows five tree shapes. Limbs reach toward scattered points inside a crown outline, and leaf cards sit on the twigs. Each shape has three levels of detail, chosen by grove.js for each 76-meter square. seasons.js draws the leaf spray that the cards share.

The game opens on a summer morning. The Light button on the start screen, or a click on the clock, steps through morning, afternoon, golden hour, night and Live. Live follows the real sun and weather in New Haven, and the Season button has its own Live. clock.js picks the moment of the chosen season when the sun stands at the target height, and a picked light always brings fair weather.

atmosphere.js keeps a height map of what stands within 100 meters of the player. The shader in gl.js reads it to darken corners, eaves and the ground under trees. The Performance setting leaves this out, and it fades indoors.

East Rock, West Rock and the lower hills are drawn in the sky shader from their bearings and rough heights, not from survey data.

## Plants and concrete

foliage.js makes bushes, hedges, planting beds and ivy from the same twig pictures as the trees. leafyBush() is a round bush and leafyPatch() covers any flat piece, such as a wall or the top of a hedge. Every twig takes its light from the whole plant. In winter the twigs switch to evergreen needles with frost on top.

Material 13.35 (`poured` in smooth.js) is poured concrete for outdoor walks, steps and low walls. The shader adds sand, stains, a broomed finish and a few hairline cracks near the camera, so it costs no extra geometry.

## Units

The world is modeled in meters and meters a second. Everything the player reads goes through `feet`, `farText` and `mph` in `transitions.js`.

## Surfaces, edges and finish

All of this lives in `gl.js`. Brick, stone and slate shift slightly as you walk past, using the depth stored with each scan, and their joints catch the light. Surfaces painted in one color are sorted by that color into stone, iron or wood, and each gets its own grain, relief and shine within 48 m. Rooms keep their own stone and iron.

Outlines can be drawn with 4 samples a pixel, or 2 on very large screens. That adds a quarter to a half to the work of the graphics chip, so `edgeSamples` starts off and only switches on when the chip has more than half of its time free. `chip` in gl.js measures that where the browser offers a timer, and elsewhere the game waits for a long steady stretch. It switches off first when the frame rate drops and tries again later, waiting longer each time. The final pass adds the color grade (cool shadows, warm lights), a soft glow, slightly darker corners and a trace of grain. Distant buildings turn blue with haze, except in fog, in bad weather and at night.

## Speed

`coverDepth` in culling.js draws the depth of solid walls and roofs within 300 m before the full surface shader runs, so hidden walls cost almost nothing. It uses only materials without holes. A new material with cut-outs must stay off the list in `coverVertex`. The shadow and sky maps draw only the ranges that reach them (`shadowReaches`), and cars, riders and doors to the side of the picture are skipped beyond 60 m (`besideView`). Reading which ground is paved, for the grass, waits until the campus is on screen (`readPaving`). Never ask WebGL a question such as `getInternalformatParameter` in every frame: the browser stops until the graphics chip has caught up.

## Brick, stone and weather

`laidBrick()` in gl.js sets bricks half over half in recessed mortar. A few stand proud, some were burnt dark, and the color drifts along a front so no stretch repeats. Warm gray trim is cut into blocks with thin joints. `aging` marks masonry outdoors: the map of roofs from above shows the shader where a ledge, a corner or damp ground is, and it adds soot, rain streaks and moss there. All of it fades out within 66 m and is off in Performance mode.

## Humanities Quadrangle

hq.js draws the building after photographs of its [York Street front](https://en.wikipedia.org/wiki/Humanities_Quadrangle), [court and restoration](https://news.yale.edu/2021/04/01/humanities-quadrangle-cherished-yale-icon-reimagined) and [carved heads](https://whc.yale.edu/from-quadrangle/stone-heads-320-york). The outline, courts and tower position come from the campus map. The map has no entrance court on York Street, so its depth is an estimate, and so are the floor heights. `hqHeight` keeps that court and the walk through the right-hand arch open. Swensen Tower reaches 61 m at the tip of its spire. Run node test-hq.cjs after a change.

## Sterling Law Building

lawschool.js draws the Law School after photographs of its [Wall Street front and library](https://en.wikipedia.org/wiki/Sterling_Law_Building) and the school's [notes on its architecture](https://law.yale.edu/about-yale-law-school/glance/architecture). The outline and the courts come from the campus map. The exact place of the entrance and the library along Wall Street, the back of the building and all heights are estimates. It shares its walls, arcades and gables with HQ through `hqKit` in hq.js. Run node test-law.cjs after a change.

## Osborn Labs and the Peabody Museum
hillhalls.js draws both from their mapped outlines, after the photographs linked at its top.
Osborn has two round towers over the arch at Prospect and Sachem Streets, a canted bay window,
gabled brownstone wings and round-arched windows on the court. The Peabody has an eight-sided
brick tower with pinnacles in the corner between two tall blocks. Its door on Sachem Street and the
fossil hall behind it are unchanged. The corner door does not open. Heights are estimates.
hillHallHeight() makes the towers and the name wall solid. Run node test-hillhalls.cjs after a change.

## Carved detail on the residential colleges
rescocarving.js adds the small parts of the colleges that resco.js builds: pointed window lights,
corner stones, moldings, pipes, gable finials, clustered chimneys, spouts, and Wrexham Tower. The
table `rescoDress` at its top says which college has what. Pierson and Davenport get sash bars,
shutters, lintels and garlands from the same file. It follows the photographs listed in resco.js.
collegetraits.js adds what only one college has: hall windows, gate piers, tower figures, the porch at
Silliman, the balcony at Timothy Dwight. Morse and Ezra Stiles use material 106.35, stones cast in
concrete, which castRubble() in gl.js draws.
The shields and figures are our own designs, and no real carving is copied. Run
node test-carvedcolleges.cjs after a change.

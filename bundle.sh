set -eu
mkdir -p dist
cat layout.html > dist/index.html
echo '<script>' >> dist/index.html
cat source.js model.js survey.js stair-data.js terrain.js steps.js strathcona.js campus.js davenportgrounds.js dcrooms.js art.js atmosphere.js culling.js gl.js landmarks.js crossarchitecture.js homes.js commercial.js namedfinish.js district.js shops.js broadway.js societies.js tomb.js apparitions.js vault.js hewitt.js rosewalk.js rivalry.js encounters.js roommates.js walks.js bulldog.js portraits.js higharch.js oldgothic.js northgothic.js othercolleges.js hq.js sterlingrooms.js nave.js sterling.js stackroom.js secretfloor.js gilmore.js starr.js linonia.js southreading.js northreading.js portals.js beinecke.js mezzanine.js bass.js paving.js fossil.js courts.js steep.js battell.js battellroom.js wright.js hillYsb.js hillKline.js hillChem.js hillKroon.js halls.js gates.js davenportarch.js davenportstyle.js grove.js facade.js architecture.js phelps.js oldcampus.js perimeter.js brickdetail.js northdetail.js centraldetail.js eastdetail.js westdetail.js moderndetail.js medicine.js science.js colleges.js civic.js doors.js doorart.js streetscape.js relief.js impacts.js rooftops.js scene.js cast.js signals.js traffic.js cars.js crashes.js streets.js transitions.js clock.js liveclocks.js belfry.js avatar.js player.js inspect.js duel.js music.js challenges.js trail.js danplay.js ambient.js dorms.js dining.js police.js academics.js duo.js publicroom.js modes.js studentlife.js shuttle-lines.js shuttle.js shuttlebody.js bladder.js recreation.js runclear.js nakedrun.js circuit.js chatter.js songbook.js ui.js >> dist/index.html
echo '</script>' >> dist/index.html
sed -n '/^<script>$/,/^<\/script>/p' dist/index.html | sed '1d;$d' | node --check
# The surface scans follow the program, so the campus can start before they arrive.
node --check materials.js
{ echo '<script>'; cat materials.js; echo '</script></body></html>'; } >> dist/index.html

// All content lives here. P(id, name, group, parents, note, unsure)
// parents = birth links only (solid). Everything else goes in LINKS (dotted).
const GROUPS = ["Primordials","Children of the Primordials","Born of Uranus","Titans' children","Olympians","Children of the gods","Mortals and nymphs"];
const PEOPLE = [];
function P(id,name,group,parents,note,unsure){PEOPLE.push({id,name,group,parents,note,unsure});}

P("chaos","Chaos",0,[],"The first of all: a yawning gap, not darkness.");
P("gaia","Gaia",0,[],"Earth. Arises alongside Chaos, not from it.");
P("tartarus","Tartarus",0,[],"The pit beneath everything.");
P("eros","Eros (primordial)",0,[],"The drive that makes things unite and generate.");

P("erebus","Erebus",1,["chaos"],"Darkness.");
P("nyx","Nyx",1,["chaos"],"Night.");
P("uranus","Uranus",1,["gaia"],"Sky. Gaia's son, then consort.");
P("ourea","Ourea",1,["gaia"],"The Mountains.");
P("pontus","Pontus",1,["gaia"],"The Sea.");
P("aether","Aether",1,["erebus","nyx"],"Light.");
P("hemera","Hemera",1,["erebus","nyx"],"Day.");

[["oceanus","Oceanus","The encircling river."],["coeus","Coeus","Titan."],["crius","Crius","Titan."],["hyperion","Hyperion","Titan of light."],["iapetus","Iapetus","Father of Prometheus and Atlas."],["cronus","Cronus","Youngest Titan. Castrates Uranus on Gaia's behalf, then swallows his own children."],["theia","Theia","Titaness."],["rhea","Rhea","Saves Zeus from Cronus."],["themis","Themis","Law and order."],["mnemosyne","Mnemosyne","Memory."],["phoebe","Phoebe","Titaness."],["tethys","Tethys","Titaness of the waters."]].forEach(t=>P(t[0],t[1],2,["gaia","uranus"],t[2]));
P("cyclopes","The Cyclopes",2,["gaia","uranus"],"Brontes, Steropes and Arges. Shut back inside Gaia by Uranus.");
P("hundred","The Hundred-Handers",2,["gaia","uranus"],"Cottus, Briareus and Gyges. Imprisoned with the Cyclopes.");
P("aphrodite","Aphrodite",4,["uranus"],"Born from the sea foam where Uranus's severed genitals fell.");
P("erinyes","The Furies",2,["gaia","uranus"],"Born from the blood of Uranus falling on Gaia.");

[["hestia","Hestia","The hearth."],["demeter","Demeter","The harvest."],["hera","Hera","Queen of heaven; marriage, and long memory for slights."],["hades","Hades","Lord of the underworld."],["poseidon","Poseidon","The sea."],["zeus","Zeus","Youngest child; frees his siblings and overthrows Cronus."]].forEach(t=>P(t[0],t[1],4,["cronus","rhea"],t[2]));

P("helios","Helios",3,["hyperion","theia"],"The Sun.");
P("selene","Selene",3,["hyperion","theia"],"The Moon.");
P("eos","Eos",3,["hyperion","theia"],"The Dawn.");
P("leto","Leto",3,["coeus","phoebe"],"Mother of Apollo and Artemis.");
P("metis","Metis",3,["oceanus","tethys"],"Oceanid. Zeus swallows her before Athena is born.");
P("clymene_o","Clymene (Oceanid)",3,["oceanus","tethys"],"Wife of Iapetus.");
P("cephissus","Cephissus",3,["oceanus","tethys"],"River god.");
P("inachus","Inachus",3,["oceanus","tethys"],"River god, father of Io.");
P("atlas","Atlas",3,["iapetus","clymene_o"],"Condemned to hold up the sky.");
P("prometheus","Prometheus",3,["iapetus","clymene_o"],"Shapes humankind and steals fire for it.");
P("epimetheus","Epimetheus",3,["iapetus","clymene_o"],"Hindsight. Accepts Pandora.");

P("athena","Athena",4,["zeus","metis"],"Springs from Zeus's head.");
P("apollo","Apollo",4,["zeus","leto"],"Sun, music, prophecy. Fry merges him with Helios.");
P("artemis","Artemis",4,["zeus","leto"],"The hunt and the moon.");
P("ares","Ares",4,["zeus","hera"],"War.");
P("hephaestus","Hephaestus",4,["zeus","hera"],"The smith. Makes Pandora's body.","Some tellings say Hera bore him alone.");
P("maia","Maia",3,["atlas"],"Mother of Hermes.");
P("hermes","Hermes",4,["zeus","maia"],"Messenger and trickster.");
P("dionysus","Dionysus",4,["zeus","semele"],"Wine and ecstasy.");

P("persephone","Persephone",5,["zeus","demeter"],"Taken to the underworld by Hades; her absence makes winter.");
P("eros2","Eros (younger)",5,["aphrodite","ares"],"The archer who falls for Psyche.","Parentage varies between tellings.");
P("harmonia","Harmonia",5,["aphrodite","ares"],"Marries Cadmus.");
P("pan","Pan",5,["hermes"],"God of wild places, with pipes.","His mother differs between tellings.");

P("pandora","Pandora",6,[],"The first woman, made at Zeus's order. Opens the jar.");
P("deucalion","Deucalion",6,["prometheus"],"Survives the flood and repeoples the earth.");
P("pyrrha","Pyrrha",6,["epimetheus","pandora"],"Survives the flood with Deucalion.");
P("io","Io",6,["inachus"],"Loved by Zeus, turned into a cow, hounded by Hera.");
P("epaphus","Epaphus",6,["zeus","io"],"Taunts Phaethon about his parentage.");
P("libya","Libya",6,["epaphus"],"Links Io's line to Thebes and Crete.");
P("agenor","Agenor",6,["libya","poseidon"],"King of Tyre.");
P("europa","Europa",6,["agenor"],"Carried off by Zeus as a bull.");
P("cadmus","Cadmus",6,["agenor"],"Searches for Europa and founds Thebes.");
P("semele","Semele",6,["cadmus","harmonia"],"Asks to see Zeus in his glory, and burns.");
P("clymene_m","Clymene (Phaethon's mother)",6,[],"Reassures Phaethon about his father.","Often an Oceanid too; kept apart from Iapetus's wife here.");
P("phaethon","Phaethon",6,["apollo","clymene_m"],"Drives the sun chariot for a day, disastrously. (Classically the son of Helios.)");
P("psyche","Psyche",6,[],"Mortal who wins Eros and becomes immortal.");
P("marsyas","Marsyas",6,[],"Satyr who challenges Apollo with the flute and is flayed.");
P("liriope","Liriope",6,[],"Nymph, mother of Narcissus.");
P("narcissus","Narcissus",6,["cephissus","liriope"],"Falls in love with his own reflection.");
P("echo","Echo",6,[],"Mountain nymph who can only repeat what others say.","No settled parentage.");
P("gordias","Gordias",6,[],"Peasant who becomes king of Phrygia; ties the Gordian knot.");
P("midas","Midas",6,[],"King with the golden touch, later with donkey's ears.");

// Story links: [from, to, label], read as "from <label> to"
const LINKS = [
 ["cronus","uranus","castrates"],["gaia","cronus","arms with the sickle"],["cronus","zeus","is overthrown by"],
 ["cronus","rhea","married to"],["zeus","hera","married to"],["zeus","metis","swallows"],
 ["prometheus","zeus","steals fire from"],["hephaestus","pandora","shapes"],["epimetheus","pandora","marries"],
 ["deucalion","pyrrha","married to"],["hades","persephone","abducts"],
 ["zeus","io","pursues"],["hera","io","torments"],["epaphus","phaethon","taunts"],
 ["zeus","europa","abducts"],["cadmus","harmonia","marries"],["zeus","semele","loves"],
 ["eros2","psyche","marries"],["aphrodite","psyche","persecutes"],
 ["athena","marsyas","discards the flute found by"],["apollo","marsyas","flays"],
 ["hera","echo","curses"],["echo","narcissus","loves"],
 ["gordias","midas","adopts"],["dionysus","midas","grants the golden touch to"],
 ["apollo","midas","gives donkey's ears to"],["pan","apollo","competes in music with"]
];

P("ixion","Ixion",6,[],"King of the Lapiths, bound to a wheel of fire.","His parentage differs between tellings.");
P("nephele","Nephele",6,[],"A cloud shaped by Zeus in Hera's likeness.");
P("tantalus",  "Tantalus",6,["zeus"],"Favourite of the gods who abused their hospitality.");
P("sisyphus","Sisyphus",6,[],"Cunning king of Corinth.");
P("arachne","Arachne",6,[],"A weaver of great skill and little tact.");
LINKS.push(["ixion","hera","tries to seduce"],["zeus","ixion","punishes"],["zeus","nephele","creates"],
  ["athena","arachne","turns into a spider"],["zeus","tantalus","punishes"],["zeus","sisyphus","punishes"]);

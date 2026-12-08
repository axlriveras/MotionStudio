[out:json][timeout:30];
(
  way["building"](21.031690,-104.373350,21.039690,-104.365350);
  relation["building"]["type"="multipolygon"](21.031690,-104.373350,21.039690,-104.365350);
  way["highway"](21.031690,-104.373350,21.039690,-104.365350);
  way["leisure"~"^(park|garden)$"](21.031690,-104.373350,21.039690,-104.365350);
  relation["leisure"~"^(park|garden)$"]["type"="multipolygon"](21.031690,-104.373350,21.039690,-104.365350);
  way["landuse"="grass"](21.031690,-104.373350,21.039690,-104.365350);
  relation["landuse"="grass"]["type"="multipolygon"](21.031690,-104.373350,21.039690,-104.365350);
  node["natural"="tree"](21.031690,-104.373350,21.039690,-104.365350);
);
out geom;

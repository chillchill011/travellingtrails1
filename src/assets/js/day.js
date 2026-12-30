/* The day. Reads the visitor's clock, works out where they roughly are from the device's time zone, then sunrise, sunset, moon
   and season for that place, and sets every colour on the page. Loaded in <head> before the page draws, so there is no flash.
   Nothing here needs updating by hand, and no permission is asked unless the visitor presses "Use my exact location".
   window.Day: t (hours), sunrise, sunset, light (dark text or light text), c (colours now), phase, place, season, when (Date),
   moon (0 new, .5 full), moonAt (0 rising to 1 setting, null when down), stars (local star time in degrees).
   hold(hours) shows another time, hold(null) returns to the clock. look({ month, zone }) shows another month or place.
   Fires "daychange" on document. */
(function () {
  var me = document.currentScript.dataset, root = document.documentElement, KEY = "travelling-trails-time", LOOK = "travelling-trails-look", PLACE = "travelling-trails-place";
  var HOME = { name: me.home || "Pune", lat: +me.latitude || 18.52, lon: +me.longitude || 73.86, zone: me.zone || "Asia/Kolkata" }, RAD = Math.PI / 180;
  /* Every time zone's main city with its latitude and longitude in whole degrees, from the public IANA time zone database. */
  var ZONES = "Abidjan+5-4;Accra+6+0;Addis_Ababa+9+39;Algiers+37+3;Asmara+15+39;Asmera+15+39;Bamako+13-8;Bangui+4+19;Banjul+13-17;Bissau+12-16;Blantyre-16+35;Brazzaville-4+15;Bujumbura-3+29;Cairo+30+31;Casablanca+34-8;Ceuta+36-5;Conakry+10-14;Dakar+15-17;Dar_es_Salaam-7+39;Djibouti+12+43;Douala+4+10;El_Aaiun+27-13;Freetown+8-13;Gaborone-25+26;Harare-18+31;Johannesburg-26+28;Juba+5+32;Kampala+0+32;Khartoum+16+33;Kigali-2+30;Kinshasa-4+15;Lagos+6+3;Libreville+0+9;Lome+6+1;Luanda-9+13;Lubumbashi-12+27;Lusaka-15+28;Malabo+4+9;Maputo-26+33;Maseru-29+28;Mbabane-26+31;Mogadishu+2+45;Monrovia+6-11;Nairobi-1+37;Ndjamena+12+15;Niamey+14+2;Nouakchott+18-16;Ouagadougou+12-2;Porto-Novo+6+3;Sao_Tome+0+7;Timbuktu+13-8;Tripoli+33+13;Tunis+37+10;Windhoek-23+17;Adak+52-177;Anchorage+61-150;Anguilla+18-63;Antigua+17-62;Araguaina-7-48;Buenos_Aires-35-58;Catamarca-28-66;ComodRivadavia-28-66;Cordoba-31-64;Jujuy-24-65;La_Rioja-29-67;Mendoza-33-69;Rio_Gallegos-52-69;Salta-25-65;San_Juan-32-69;San_Luis-33-66;Tucuman-27-65;Ushuaia-55-68;Aruba+12-70;Asuncion-25-58;Atikokan+49-92;Atka+52-177;Bahia-13-39;Bahia_Banderas+21-105;Barbados+13-60;Belem-1-48;Belize+18-88;Blanc-Sablon+51-57;Boa_Vista+3-61;Bogota+5-74;Boise+44-116;Cambridge_Bay+69-105;Campo_Grande-20-55;Cancun+21-87;Caracas+10-67;Cayenne+5-52;Cayman+19-81;Chicago+42-88;Chihuahua+29-106;Ciudad_Juarez+32-106;Coral_Harbour+49-92;Costa_Rica+10-84;Coyhaique-46-72;Creston+49-117;Cuiaba-16-56;Curacao+12-69;Danmarkshavn+77-19;Dawson+64-139;Dawson_Creek+56-120;Denver+40-105;Detroit+42-83;Dominica+15-61;Edmonton+54-113;Eirunepe-7-70;El_Salvador+14-89;Ensenada+33-117;Fort_Nelson+59-123;Fort_Wayne+40-86;Fortaleza-4-38;Glace_Bay+46-60;Godthab+64-52;Goose_Bay+53-60;Grand_Turk+21-71;Grenada+12-62;Guadeloupe+16-62;Guatemala+15-91;Guayaquil-2-80;Guyana+7-58;Halifax+45-64;Havana+23-82;Hermosillo+29-111;Indianapolis+40-86;Knox+41-87;Marengo+38-86;Petersburg+38-87;Tell_City+38-87;Vevay+39-85;Vincennes+39-88;Winamac+41-87;Inuvik+68-134;Iqaluit+64-68;Jamaica+18-77;Juneau+58-134;Louisville+38-86;Monticello+37-85;Knox_IN+41-87;Kralendijk+12-68;La_Paz-16-68;Lima-12-77;Los_Angeles+34-118;Lower_Princes+18-63;Maceio-10-36;Managua+12-86;Manaus-3-60;Marigot+18-63;Martinique+15-61;Matamoros+26-98;Mazatlan+23-106;Menominee+45-88;Merida+21-90;Metlakatla+55-132;Mexico_City+19-99;Miquelon+47-56;Moncton+46-65;Monterrey+26-100;Montevideo-35-56;Montreal+44-79;Montserrat+17-62;Nassau+25-77;New_York+41-74;Nipigon+44-79;Nome+64-165;Noronha-4-32;Beulah+47-102;Center+47-101;New_Salem+47-101;Nuuk+64-52;Ojinaga+30-104;Panama+9-80;Pangnirtung+64-68;Paramaribo+6-55;Phoenix+33-112;Port-au-Prince+19-72;Port_of_Spain+11-62;Porto_Acre-10-68;Porto_Velho-9-64;Puerto_Rico+18-66;Punta_Arenas-53-71;Rainy_River+50-97;Rankin_Inlet+63-92;Recife-8-35;Regina+50-105;Resolute+75-95;Rio_Branco-10-68;Rosario-31-64;Santa_Isabel+33-117;Santarem-2-55;Santiago-33-71;Santo_Domingo+18-70;Sao_Paulo-24-47;Scoresbysund+70-22;Shiprock+40-105;Sitka+57-135;St_Barthelemy+18-63;St_Johns+48-53;St_Kitts+17-63;St_Lucia+14-61;St_Thomas+18-65;St_Vincent+13-61;Swift_Current+50-108;Tegucigalpa+14-87;Thule+77-69;Thunder_Bay+44-79;Tijuana+33-117;Toronto+44-79;Tortola+18-65;Vancouver+49-123;Virgin+18-65;Whitehorse+61-135;Winnipeg+50-97;Yakutat+60-140;Yellowknife+54-113;Casey-66+111;Davis-69+78;DumontDUrville-67+140;Macquarie-54+159;Mawson-68+63;McMurdo-78+167;Palmer-65-64;Rothera-68-68;South_Pole-78+167;Syowa-69+40;Troll-72+3;Vostok-78+107;Longyearbyen+78+16;Aden+13+45;Almaty+43+77;Amman+32+36;Anadyr+65+177;Aqtau+45+50;Aqtobe+50+57;Ashgabat+38+58;Ashkhabad+38+58;Atyrau+47+52;Baghdad+33+44;Bahrain+26+51;Baku+40+50;Bangkok+14+101;Barnaul+53+84;Beirut+34+36;Bishkek+43+75;Brunei+5+115;Calcutta+23+88;Chita+52+113;Choibalsan+48+107;Chongqing+31+121;Chungking+31+121;Colombo+7+80;Dacca+24+90;Damascus+34+36;Dhaka+24+90;Dili-9+126;Dubai+25+55;Dushanbe+39+69;Famagusta+35+34;Gaza+32+34;Harbin+31+121;Hebron+32+35;Ho_Chi_Minh+11+107;Hong_Kong+22+114;Hovd+48+92;Irkutsk+52+104;Istanbul+41+29;Jakarta-6+107;Jayapura-3+141;Jerusalem+32+35;Kabul+35+69;Kamchatka+53+159;Karachi+25+67;Kashgar+44+88;Kathmandu+28+85;Katmandu+28+85;Khandyga+63+136;Kolkata+23+88;Krasnoyarsk+56+93;Kuala_Lumpur+3+102;Kuching+2+110;Kuwait+29+48;Macao+22+114;Macau+22+114;Magadan+60+151;Makassar-5+119;Manila+15+121;Muscat+24+59;Nicosia+35+33;Novokuznetsk+54+87;Novosibirsk+55+83;Omsk+55+73;Oral+51+51;Phnom_Penh+12+105;Pontianak+0+109;Pyongyang+39+126;Qatar+25+52;Qostanay+53+64;Qyzylorda+45+65;Rangoon+17+96;Riyadh+25+47;Saigon+11+107;Sakhalin+47+143;Samarkand+40+67;Seoul+38+127;Shanghai+31+121;Singapore+1+104;Srednekolymsk+67+154;Taipei+25+122;Tashkent+41+69;Tbilisi+42+45;Tehran+36+51;Tel_Aviv+32+35;Thimbu+27+90;Thimphu+27+90;Tokyo+36+140;Tomsk+56+85;Ujung_Pandang-5+119;Ulaanbaatar+48+107;Ulan_Bator+48+107;Urumqi+44+88;Ust-Nera+65+143;Vientiane+18+103;Vladivostok+43+132;Yakutsk+62+130;Yangon+17+96;Yekaterinburg+57+61;Yerevan+40+44;Azores+38-26;Bermuda+32-65;Canary+28-15;Cape_Verde+15-24;Faeroe+62-7;Faroe+62-7;Jan_Mayen+60+11;Madeira+33-17;Reykjavik+64-22;South_Georgia-54-37;St_Helena-16-6;Stanley-52-58;ACT-34+151;Adelaide-35+139;Brisbane-27+153;Broken_Hill-32+141;Canberra-34+151;Currie-43+147;Darwin-12+131;Eucla-32+129;Hobart-43+147;LHI-32+159;Lindeman-20+149;Lord_Howe-32+159;Melbourne-38+145;NSW-34+151;North-12+131;Perth-32+116;Queensland-27+153;South-35+139;Sydney-34+151;Tasmania-43+147;Victoria-38+145;West-32+116;Yancowinna-32+141;Amsterdam+52+5;Andorra+42+2;Astrakhan+46+48;Athens+38+24;Belfast+52+0;Belgrade+45+20;Berlin+52+13;Bratislava+48+17;Brussels+51+4;Bucharest+44+26;Budapest+48+19;Busingen+48+9;Chisinau+47+29;Copenhagen+56+13;Dublin+53-6;Gibraltar+36-5;Guernsey+49-3;Helsinki+60+25;Isle_of_Man+54-4;Jersey+49-2;Kaliningrad+55+20;Kiev+50+31;Kirov+59+50;Kyiv+50+31;Lisbon+39-9;Ljubljana+46+15;London+52+0;Luxembourg+50+6;Madrid+40-4;Malta+36+15;Mariehamn+60+20;Minsk+54+28;Monaco+44+7;Moscow+56+38;Oslo+60+11;Paris+49+2;Podgorica+42+19;Prague+50+14;Riga+57+24;Rome+42+12;Samara+53+50;San_Marino+44+12;Sarajevo+44+18;Saratov+52+46;Simferopol+45+34;Skopje+42+21;Sofia+43+23;Stockholm+59+18;Tallinn+59+25;Tirane+41+20;Tiraspol+47+29;Ulyanovsk+54+48;Uzhgorod+50+31;Vaduz+47+10;Vatican+42+12;Vienna+48+16;Vilnius+55+25;Volgograd+49+44;Warsaw+52+21;Zagreb+46+16;Zaporozhye+50+31;Zurich+47+9;Antananarivo-19+48;Chagos-7+72;Christmas-10+106;Cocos-12+97;Comoro-12+43;Kerguelen-49+70;Mahe-5+55;Maldives+4+74;Mauritius-20+58;Mayotte-13+45;Reunion-21+55;Apia-14-172;Auckland-37+175;Bougainville-6+156;Chatham-44-177;Chuuk+7+152;Easter-27-109;Efate-18+168;Enderbury-3-172;Fakaofo-9-171;Fiji-18+178;Funafuti-9+179;Galapagos-1-90;Gambier-23-135;Guadalcanal-10+160;Guam+13+145;Honolulu+21-158;Johnston+21-158;Kanton-3-172;Kiritimati+2-157;Kosrae+5+163;Kwajalein+9+167;Majuro+7+171;Marquesas-9-140;Midway+28-177;Nauru-1+167;Niue-19-170;Norfolk-29+168;Noumea-22+166;Pago_Pago-14-171;Palau+7+134;Pitcairn-25-130;Pohnpei+7+158;Ponape+7+158;Port_Moresby-10+147;Rarotonga-21-160;Saipan+15+146;Samoa-14-171;Tahiti-18-150;Tarawa+1+173;Tongatapu-21-175;Truk+7+152;Wake+19+167;Wallis-13-176;Yap+7+152";
  var mod = function (v, m) { return ((v % m) + m) % m; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); }, sin = function (d) { return Math.sin(d * RAD); }, cos = function (d) { return Math.cos(d * RAD); };
  function store(s, k, v) { try { var b = s === "tab" ? sessionStorage : localStorage; if (v === undefined) return b.getItem(k); v === null ? b.removeItem(k) : b.setItem(k, v); } catch (e) {} return null; }

  function read(s, k, none) { try { return JSON.parse(store(s, k)) || none; } catch (e) { return none; } }

  // ---------- where: the visitor's exact spot if they chose to give it, else the time zone's city, else home
  function city(zone) { var n = (zone || "").split("/").pop(); if (n === "Kolkata" || n === "Calcutta") return HOME; var m = n && new RegExp("(?:^|;)" + n.replace(/[^\w-]/g, "") + "([+-]\\d+)([+-]\\d+)").exec(ZONES); return m && { name: n.replace(/_/g, " "), lat: +m[1], lon: +m[2], zone: zone }; }
  function mine() { var zone = ""; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} return city(zone); }
  var other = read("tab", LOOK, {}), exact = read("kept", PLACE, null);
  function where(off) { var p = other.zone ? city(other.zone) : exact ? { name: "your location", lat: exact[0], lon: exact[1], exact: true } : mine(); return p || { name: HOME.name, lat: HOME.lat, lon: off * 15, guess: true }; }
  function offset(at) { // hours ahead of UTC, in the place being shown
    if (!other.zone) return -at.getTimezoneOffset() / 60;
    try { var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: other.zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).forEach(function (x) { o[x.type] = +x.value; }); return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - at.getTime()) / 9e5) / 4; } catch (e) { return -at.getTimezoneOffset() / 60; }
  }

  // ---------- sun, moon and star time (short formulas from Meeus, good to a minute or two)
  function sunAt(d) { var g = 357.529 + 0.98560028 * d, L = 280.459 + 0.98564736 * d, l = L + 1.915 * sin(g) + 0.02 * sin(2 * g); return { l: l, g: g, dec: Math.asin(sin(23.44) * sin(l)) / RAD, ra: Math.atan2(cos(23.44) * sin(l), cos(l)) / RAD, L: L }; }
  function moonOf(d) { var s = sunAt(d), M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, L = 218.316 + 13.176396 * d, D = L - s.L, l = L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) - 0.186 * sin(s.g), b = 5.128 * sin(F), e = 23.44; return { age: mod(l - s.l, 360) / 360, dec: Math.asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l)) / RAD, ra: Math.atan2(sin(l) * cos(e) - Math.tan(b * RAD) * sin(e), cos(l)) / RAD }; }
  function half(lat, dec, edge) { return Math.acos(Math.max(-1, Math.min(1, (sin(edge) - sin(lat) * sin(dec)) / (cos(lat) * cos(dec) || 1e-6)))) / RAD / 15; }

  // ---------- the usual season for a place and month. Not a forecast.
  /* name, grass, hills, how strongly they tint, trees, waterfall, chance of rain, of snow, morning fog, cold (no insects) */
  var S = {
    monsoon: ["Monsoon", "#569a38", "#4d8a5c", 0.8, "#3f8340", 1, 0.62, 0, 0.45, 0], after: ["After the rains", "#8dab45", "#7a9c64", 0.55, "#55893f", 0.65, 0.12, 0, 0.5, 0], foggy: ["Winter", "#b5a85c", "#93a07a", 0.5, "#64864a", 0.32, 0, 0, 1, 0], hot: ["Summer", "#cfae54", "#ad9a6c", 0.75, "#7b8d4b", 0.1, 0.03, 0, 0, 0],
    wet: ["Rainy season", "#5f9c40", "#4f8a5e", 0.7, "#3d8142", 0.9, 0.42, 0, 0.3, 0], dry: ["Dry season", "#bba656", "#93a070", 0.55, "#6b8a48", 0.3, 0.05, 0, 0.2, 0], desert: ["Desert", "#dcbf85", "#cba877", 0.85, "#8d9458", 0, 0, 0, 0.1, 0],
    snow: ["Winter", "#edf2f5", "#c3d1dc", 0.95, "#7d9186", 0.35, 0, 0.6, 0.35, 1], grey: ["Winter", "#8da064", "#8a9a86", 0.5, "#75835f", 0.75, 0.42, 0, 0.6, 1], spring: ["Spring", "#7fb24d", "#7ea876", 0.5, "#69a24c", 0.85, 0.22, 0, 0.35, 0], summer: ["Summer", "#8fac50", "#789f70", 0.45, "#4d8a45", 0.45, 0.12, 0, 0.1, 0], autumn: ["Autumn", "#bd9a4a", "#a99065", 0.55, "#c97a2e", 0.6, 0.25, 0, 0.75, 0] };
  function kind(lat, lon, m) { // m: 0 January to 11 December
    var a = Math.abs(lat), n = lat < 0 ? (m + 6) % 12 : m;
    if (lat >= 6 && lat <= 31 && lon >= 66 && lon <= 100) return m >= 5 && m <= 8 ? "monsoon" : m >= 9 && m <= 10 ? "after" : m >= 2 && m <= 4 ? "hot" : lat > 9 ? "foggy" : "dry";
    if ((lat >= 14 && lat <= 34 && lon >= -17 && lon <= 63) || (lat <= -19 && lat >= -30 && lon > 118 && lon < 142)) return "desert";
    if (a < 23.5) return n >= 4 && n <= 9 ? "wet" : "dry";
    var mild = a < 38 || (lon > -12 && lon < 7 && a < 60) || (lon < 28 && lon > -12 && a < 45) || (lon < -121 && a < 50) || lat < 0;
    var cold = a > 58 ? n >= 10 || n <= 3 : n === 11 || n <= 1; if (cold) return mild ? "grey" : "snow";
    return n <= 4 ? "spring" : n <= 7 ? "summer" : "autumn";
  }
  function season(p, w, t, rise) {
    var m = w.getUTCMonth(), k = kind(p.lat, p.lon, m), s = S[k], h = w.getTime() / 36e5 - w.getUTCHours() - w.getUTCMinutes() / 60 + t, picked = other.month != null;
    // Rain and snow come in spells of a few hours, the same for everyone in that place on that day.
    var spell = 0.5 + 0.25 * Math.sin(h * 0.83 + p.lat) + 0.16 * Math.sin(h * 0.31 + p.lon) + 0.09 * Math.sin(h * 1.9), need = function (c) { return c ? clamp((spell - 1 + (picked && c > 0.2 ? 1.1 : 0.08 + c * 0.84)) * 5) : 0; }, morning = Math.exp(-Math.pow((t - rise - 0.5) / (t < rise ? 2.4 : 1.7), 2));
    var gul = (k === "hot" || (k === "monsoon" && m === 5)) ? "#d64f2c" : k === "spring" ? "#eab3c4" : null; // gulmohar in the Indian summer, blossom in spring
    return { key: k, name: s[0], grass: s[1], hill: s[2], tint: s[3], tree: s[4], fall: s[5], rain: need(s[6]), snow: need(s[7]), fog: s[8] * (morning < 0.03 ? 0 : morning), cold: !!s[9], bloom: gul };
  }

  /* Moments of the day, in hours from sunrise (R) or sunset (S). Page colours stay clearly light or clearly dark, so text is
     readable at every minute; between the two sets the page changes over quickly, at dawn and at dusk. */
  var K = [
    ["night", "R", -1.4, 0, { bg: "#0f1931", alt: "#16223f", line: "#2c3b5e", ink: "#eef1fa", mute: "#aeb9d4", accent: "#f0c27a", top: "#070d22", mid: "#111d40", low: "#24386a", hill: "#0d1732", grass: "#2c4a45", dim: 0.82 }],
    ["first light", "R", -0.75, 0, { bg: "#24244a", alt: "#2d2d57", line: "#454573", ink: "#f5f0fa", mute: "#c0bbd8", accent: "#f6bd92", top: "#1a1f4c", mid: "#54406f", low: "#d0817a", hill: "#1e2146", grass: "#3a5449", dim: 0.88 }],
    ["sunrise", "R", -0.25, 1, { bg: "#fff1e6", alt: "#fde4d3", line: "#efcdb8", ink: "#2a1c1b", mute: "#6b4f4a", accent: "#9c421c", top: "#cbd9ee", mid: "#ffdccb", low: "#ffb98d", hill: "#b5787a", grass: "#8f9a5a", dim: 1 }],
    ["morning", "R", 1.4, 1, { bg: "#fffcf6", alt: "#f4f4ea", line: "#e2e3d6", ink: "#1b1d1b", mute: "#535951", accent: "#1f6480", top: "#b4daf0", mid: "#d8edf6", low: "#fdf3df", hill: "#7da078", grass: "#7ea253", dim: 1 }],
    ["midday", "N", 0, 1, { bg: "#ffffff", alt: "#f1f5f2", line: "#dde4e0", ink: "#17191a", mute: "#525859", accent: "#1f6287", top: "#9fd2f0", mid: "#c9e7f7", low: "#eef9fb", hill: "#6f9a72", grass: "#7a9d52", dim: 1 }],
    ["afternoon", "S", -2.2, 1, { bg: "#fffdf5", alt: "#f7f3e2", line: "#e8e0c4", ink: "#1e1c17", mute: "#5b5545", accent: "#275f7c", top: "#a9d3ea", mid: "#d8e9ec", low: "#fdf0cf", hill: "#86996a", grass: "#8aa14e", dim: 1 }],
    ["golden hour", "S", -0.8, 1, { bg: "#fff3d6", alt: "#fde6b6", line: "#ecd09a", ink: "#2b2012", mute: "#66502f", accent: "#8a4a0f", top: "#f0d9a8", mid: "#ffd896", low: "#ffb95f", hill: "#a07f44", grass: "#b09a3e", dim: 1 }],
    ["sunset", "S", 0, 1, { bg: "#ffe5d2", alt: "#fdd2b7", line: "#eab694", ink: "#2d1a1a", mute: "#6a403a", accent: "#8f3313", top: "#e9bcb6", mid: "#ffb692", low: "#ff8f5c", hill: "#91544e", grass: "#9a7f42", dim: 0.98 }],
    ["dusk", "S", 0.45, 0, { bg: "#33284c", alt: "#3e325a", line: "#584a78", ink: "#faf1f6", mute: "#cbbcd6", accent: "#ffb890", top: "#282354", mid: "#6b3f6c", low: "#d9735c", hill: "#2b2144", grass: "#4a5040", dim: 0.9 }],
    ["evening", "S", 1, 0, { bg: "#1a2146", alt: "#232b55", line: "#394370", ink: "#f0f0fa", mute: "#b6bbd8", accent: "#f7c288", top: "#0f1639", mid: "#262c62", low: "#5b4a80", hill: "#141a3c", grass: "#33504a", dim: 0.85 }],
    ["night", "S", 1.7, 0, null]];
  K[10][4] = K[0][4];
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }, hex = function (c) { return "#" + c.map(function (v) { return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(""); };
  function mix(a, b, k) { var x = rgb(a), y = rgb(b); return hex(x.map(function (v, i) { return v + (y[i] - v) * k; })); }
  function blend(A, B, k) { var o = {}; for (var n in A) o[n] = typeof A[n] === "number" ? A[n] + (B[n] - A[n]) * k : mix(A[n], B[n], k); return o; }

  // ---------- the moment being shown
  var Day = (window.Day = { held: null, mix: mix }), rise = 6, set = 18, noon = 12, shown = null, raf = 0;
  function moment() {
    var real = new Date(), off = offset(real), w = new Date(real.getTime() + off * 36e5);
    if (other.month != null) { w = new Date(Date.UTC(w.getUTCFullYear(), other.month, 15, w.getUTCHours(), w.getUTCMinutes(), w.getUTCSeconds())); off = offset(new Date(w.getTime() - off * 36e5)); }
    var hour = Day.held == null ? w.getUTCHours() + w.getUTCMinutes() / 60 + w.getUTCSeconds() / 3600 : Day.held, p = where(off), midnight = w.getTime() - mod(w.getTime(), 864e5), when = new Date(midnight + (hour - off) * 36e5), d = (when.getTime() - 9467280e5) / 864e5, s = sunAt((midnight + (12 - off) * 36e5 - 9467280e5) / 864e5);
    // Near the poles the sun may not rise or set at all: keep a short day or a short night, so the page still moves through its colours.
    var h = Math.max(0.5, Math.min(11.5, half(p.lat, s.dec, -0.833))), eq = mod(s.L - s.ra + 180, 360) - 180; noon = 12 - p.lon / 15 + off - eq / 15; noon = mod(noon - 6, 24) + 6; rise = noon - h; set = noon + h;
    var m = moonOf(d), star = mod(280.46062 + 360.98564737 * d + p.lon, 360), H = mod(star - m.ra + 180, 360) - 180, up = half(p.lat, m.dec, 0.1) * 15;
    Day.t = mod(hour - noon + 12, 24) + noon - 12; Day.sunrise = rise; Day.sunset = set; Day.place = p; Day.when = when; Day.moon = m.age; Day.stars = star; Day.moonAt = Math.abs(H) < up ? 0.5 + H / (2 * up) : null; Day.season = season(p.guess ? HOME : p, w, hour, rise);
  }
  function look(t) {
    var h = (set - rise) / 2, day = Math.min(1, h / 4), dark = Math.min(1, (12 - h) / 2.4), at = K.map(function (k) { if (k[1] === "N") return noon; var out = (k[1] === "R") === (k[2] < 0); return k[2] * (out ? dark : day) + (k[1] === "R" ? rise : set); }), i = 0; while (i < K.length - 1 && t >= at[i + 1]) i++;
    if (t < at[0] || i >= K.length - 1) return { light: false, phase: "night", c: K[0][4] };
    var a = K[i], b = K[i + 1], k = (t - at[i]) / (at[i + 1] - at[i]);
    if (a[3] !== b[3]) return k < 0.5 ? { light: !!a[3], phase: a[0], c: a[4] } : { light: !!b[3], phase: b[0], c: b[4] };
    return { light: !!a[3], phase: k < 0.5 ? a[0] : b[0], c: blend(a[4], b[4], k) };
  }
  // The season tints only the scenery. Page and text colours stay as they are, so reading is the same all year.
  function weather(L) {
    var c = {}, s = Day.season, wet = Math.max(s.rain, s.snow), grey = L.light ? ["#c9d3d8", "#dbe2e5", "#e8ebea"] : ["#0d1526", "#1a2438", "#2b364c"]; for (var n in L.c) c[n] = L.c[n];
    c.grass = L.light ? mix(c.grass, s.grass, s.tint) : mix(c.grass, mix(s.grass, c.hill, 0.68), s.tint); c.hill = L.light ? mix(c.hill, s.hill, s.tint * (s.key === "snow" ? 0.9 : 0.62)) : mix(c.hill, mix(s.hill, c.hill, 0.8), s.tint);
    c.top = mix(c.top, grey[0], wet * 0.7); c.mid = mix(c.mid, grey[1], Math.max(wet * 0.7, s.fog * 0.35)); c.low = mix(c.low, grey[2], Math.max(wet * 0.7, s.fog * 0.5)); return c;
  }
  /* The ground in the scenery and the footer: hill and grass together, eased toward the page colour until text on it is easy to read. */
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function ground(c) { var g = mix(c.hill, c.grass, 0.5), a = lum(c.ink), n = 0, r = function () { var b = lum(g); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }; while (r() < 6 && n++ < 14) g = mix(g, c.bg, 0.1); return g; }
  function paint(c) {
    var all = { ground: ground(c) }; for (var i in c) all[i] = c[i]; c = all;
    var v = { "--bg": c.bg, "--alt": c.alt, "--card": Day.light ? c.bg : c.alt, "--line": c.line, "--ink": c.ink, "--mute": c.mute, "--accent": c.accent, "--accent-soft": mix(c.bg, c.accent, 0.16), "--solid": c.ink, "--on-solid": c.bg, "--bar": c.bg + "f5", "--dim": c.dim.toFixed(3), "--low": c.low, "--ground": c.ground };
    for (var n in v) root.style.setProperty(n, v[n]);
    Day.c = c;
  }
  /* How far the logo's loop is: sun from 0 to .48, moon from .5 to .98. */
  function logo(t) { var d = (t - rise) / (set - rise); if (d >= 0 && d <= 1) return 0.02 + d * 0.45; var n = t > set ? t - set : t + 24 - set; return 0.52 + (n / (24 - set + rise)) * 0.45; }
  function tell() { document.dispatchEvent(new CustomEvent("daychange")); }
  function show(quick) {
    moment(); var t = Day.t, L = look(t);
    Day.phase = L.phase; Day.light = L.light; root.dataset.theme = L.light ? "light" : "dark"; root.dataset.phase = L.phase.replace(" ", "-"); root.style.setProperty("--logo-at", logo(t).toFixed(4)); aim = weather(L);
    if (!shown || quick || document.hidden) { cancelAnimationFrame(raf); raf = 0; shown = aim; paint(shown); return tell(); }
    if (!raf) { before = performance.now(); raf = requestAnimationFrame(ease); }
  }
  // Colours glide to where they should be, however often the time is moved.
  var aim = null, before = 0;
  function ease(n) { var k = 1 - Math.exp(-Math.min(60, n - before) / 130), far = 0; before = n; shown = blend(shown, aim, k); for (var i in aim) if (typeof aim[i] === "string") { var x = rgb(shown[i]), y = rgb(aim[i]); far = Math.max(far, Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1]), Math.abs(x[2] - y[2])); } if (far < 5) { shown = aim; raf = 0; } paint(shown); tell(); if (raf) raf = requestAnimationFrame(ease); }
  Day.hold = function (t, o) { Day.held = t == null ? null : ((t % 24) + 24) % 24; if (!(o && o.passing)) try { Day.held == null ? sessionStorage.removeItem(KEY) : sessionStorage.setItem(KEY, Day.held); } catch (e) {} show(); };
  Day.saved = function () { try { var v = sessionStorage.getItem(KEY); return v == null ? null : +v; } catch (e) { return null; } };
  Day.clock = function (t) { t = t == null ? Day.t : t; t = mod(t, 24); var h = Math.floor(t), m = Math.floor((t - Math.floor(t)) * 60 + 0.001); return (h % 12 || 12) + ":" + ("0" + m).slice(-2) + (h < 12 ? " am" : " pm"); };
  /* Shows another month (0 to 11) or time zone, for this visit only. look({}) returns to here and now. */
  Day.look = function (o) { other = { month: o.month == null ? undefined : +o.month, zone: o.zone || undefined }; Day.other = other; store("tab", LOOK, other.month == null && !other.zone ? null : JSON.stringify(other)); show(); };
  Day.other = other;
  /* Only runs when the visitor asks. The spot is rounded to about 10 km and stays in this browser. */
  Day.locate = function (done) { if (!navigator.geolocation) return done(false); navigator.geolocation.getCurrentPosition(function (g) { exact = [Math.round(g.coords.latitude * 10) / 10, Math.round(g.coords.longitude * 10) / 10]; store("kept", PLACE, JSON.stringify(exact)); show(); done(true); }, function () { done(false); }, { maximumAge: 36e5, timeout: 12000 }); };
  Day.forget = function () { exact = null; store("kept", PLACE, null); show(); };
  Day.held = Day.saved(); show(true);
  setInterval(function () { if (Day.held == null) show(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Day.held == null) show(true); });
})();

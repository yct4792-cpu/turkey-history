// 英文名称：时期 [短名, 全名]、阶段、类别
window.EN = {
groups:{prehist:'Prehistory & Bronze Age',iron:'Hittites & Iron Age States',hellen:'Persian & Hellenistic Era',romebyz:'Rome & Byzantium',seljuk:'Seljuks & Beyliks',ottoman:'Ottoman Empire',republic:'Republic of Turkey'},
periods:{
neo1:['Pre-Pottery Neolithic','Pre-Pottery Neolithic (Göbekli Tepe)'],neo2:['Neolithic','Neolithic (Çatalhöyük)'],chalco:['Chalcolithic','Chalcolithic Age'],ebronze:['Early Bronze','Early Bronze Age (Troy & Hattians)'],assyr:['Assyrian Colonies','Assyrian Trade Colony Period (Kültepe)'],
hitold:['Hittite Old Kingdom','Hittite Old Kingdom'],hitmid:['Hittite Middle Kingdom','Hittite Middle Kingdom'],hitnew:['Hittite Empire','Hittite New Kingdom (Empire)'],neohit:['Neo-Hittite States','Syro-Hittite (Neo-Hittite) States'],troyx:['Troy','Troy & Western Bronze Age States'],phrygia:['Phrygia','Kingdom of Phrygia'],urartu:['Urartu','Kingdom of Urartu (Van)'],ionia:['Ionia','Greek Cities of Ionia, Aeolis & Doris'],lydia:['Lydia','Kingdom of Lydia (Mermnad dynasty)'],
achae:['Achaemenid Persia','Achaemenid Persian Rule'],alex:['Alexander','Alexander & the Diadochi'],seleucid:['Seleucids','Seleucid Empire'],pergamon:['Pergamon','Attalid Kingdom of Pergamon'],bithynia:['Bithynia','Kingdom of Bithynia'],pontus:['Pontus','Kingdom of Pontus'],cappa:['Cappadocia','Kingdom of Cappadocia'],galatia:['Galatia','Galatia (Celtic state)'],commag:['Commagene','Kingdom of Commagene'],
romrep:['Roman Republic','Roman Republic (Province of Asia)'],romemp:['Roman Empire','Roman Empire (Principate to Diocletian)'],b_const:['Constantinian','Byzantine: Constantinian dynasty'],b_theo:['Theodosian','Byzantine: Valentinian–Theodosian dynasty'],b_leo:['Leonid','Byzantine: Leonid dynasty'],b_just:['Justinian','Byzantine: Justinian dynasty'],b_hera:['Heraclian','Byzantine: Heraclian dynasty'],b_isau:['Isaurian','Byzantine: Isaurian dynasty'],b_amor:['Amorian','Byzantine: Nikephorian & Amorian dynasties'],b_mace:['Macedonian','Byzantine: Macedonian dynasty'],b_douk:['Doukas','Byzantine: Doukas period (1057–1081)'],b_komn:['Komnenos','Byzantine: Komnenian dynasty'],b_ange:['Angelos','Byzantine: Angelos dynasty'],latin:['Latin Empire','Latin Empire of Constantinople'],nicaea:['Nicaea','Empire of Nicaea (Laskaris)'],trebiz:['Trebizond','Empire of Trebizond'],b_pala:['Palaiologos','Byzantine: Palaiologan dynasty'],
gseljuk:['Great Seljuks','Great Seljuk Empire'],danish:['Danishmendids','Danishmendid dynasty'],rum:['Sultanate of Rum','Seljuk Sultanate of Rum'],armcil:['Armenian Cilicia','Armenian Kingdom of Cilicia'],ilkhan:['Mongol rule','Mongol Ilkhanate rule'],beylik:['Beyliks','Anatolian Beyliks'],karaman:['Karamanids','Karamanid Beylik'],koyunlu:['Qara & Aq Qoyunlu','Qara Qoyunlu & Aq Qoyunlu'],
o_rise:['Ottoman Rise','Ottoman Empire: Rise'],o_class:['Classical Age','Ottoman Empire: Classical Age'],o_trans:['Transformation','Ottoman Empire: Transformation'],o_decl:['18th century','Ottoman Empire: Stagnation & early reform'],o_tanz:['Tanzimat','Ottoman Empire: Tanzimat & First Constitutional Era'],o_end:['Second Constitutional Era','Ottoman Empire: Second Constitutional Era & end'],
natstr:['National Struggle','War of Independence & Grand National Assembly'],r_single:['Single-party era','Republic: Single-party period'],r_multi:['Multi-party & coups','Republic: Multi-party era & coups'],r_ozal:['Özal to 2002','Republic: Liberalisation to 2002'],r_akp:['AKP era','Republic: AKP era']},
cats:{'政治':'Politics','战争':'War','文化':'Culture','宗教':'Religion','经济科技':'Economy & tech','外交':'Diplomacy'},
pcats:{'政治家与维齐尔':'Statesmen & viziers','法学家与立法者':'Jurists & lawgivers','诗人与作家':'Poets & writers','思想家与学者':'Thinkers & scholars','科学家与医生':'Scientists & physicians','建筑师与艺术家':'Architects & artists','将领与航海家':'Commanders & navigators'},
ltypes:{'法典与法令':'Codes & edicts','宪法与政体':'Constitutions & government','军政与财政改革':'Military & fiscal reform','社会与文化改革':'Social & cultural reform'}
};
// 界面文字：key → [中文, English]
window.UI = {
title:['土耳其历代全史','History of Turkey & Anatolia'],
subtitle:['从哥贝克力石阵到土耳其共和国 · 安纳托利亚一万一千年','From Göbekli Tepe to the Republic · 11,000 years of Anatolia'],
dark:['深色','Dark'],light:['浅色','Light'],
t_overview:['总览','Overview'],t_timeline:['时间轴','Timeline'],t_periods:['时期','Periods'],t_rulers:['君主','Rulers'],t_events:['大事','Events'],t_stories:['故事','Stories'],t_map:['地图','Maps'],t_people:['人物','People'],t_graph:['关系图','Relations'],t_laws:['法律改革','Laws'],t_media:['影音','Videos'],t_compare:['中外对照','Compare'],t_charts:['图表','Charts'],t_sources:['资料','Sources'],
h_overview:['同一片土地，从赫梯、拜占庭到奥斯曼与共和国','One land: Hittites, Byzantium, the Ottomans and the Republic'],
l_overview:['今天的土耳其坐落在安纳托利亚（小亚细亚）和东色雷斯，这里先后出现过数十个文明与国家。下方色带按时间先后列出这片土地上的主要政权，点任意一块即可打开详情、君主、大事和地图。','Modern Turkey covers Anatolia (Asia Minor) and East Thrace, home to dozens of civilisations. Tap any block in the ribbon for details, rulers, events and a map. Descriptions are in Chinese; switch a pop-up to English Wikipedia to read in English.'],
h_stages:['七大历史阶段','Seven eras'],
h_timeline:['政权并立时间轴','Timeline of states'],l_timeline:['纵向从上到下为时间，同一时期并存的政权并排显示。越早的年代压缩得越多。斜纹为时期名称而非单一国家。点色条看详情。','Time runs downward; states that existed at the same time sit side by side. Earlier periods are compressed. Striped bars are period names, not single states.'],
h_periods:['历代时期与政权','Periods and states'],l_periods:['按七个历史阶段排列，点卡片阅读详情与地图。','Grouped into seven eras. Tap a card for details and a map.'],
h_rulers:['历代君主与领导人','Rulers and leaders'],l_rulers:['可按时期筛选，或搜索中文名、原文名、事迹（例如“苏莱曼”“Mehmed”“立法”）。','Filter by period or search Chinese or original names (e.g. Süleyman, Mehmed).'],
h_events:['历代大事年表','Chronology of events'],l_events:['按年代排列。可按类别、阶段筛选或搜索关键词，点事件看全文、当时的君主与资料链接。','In date order. Filter by category or era, or search; tap an event for the full text and links.'],
h_stories:['历史故事','Stories from history'],l_stories:['挑选了一些有名或有趣的故事，点开可读全文，并可直接在弹窗里读维基百科、看视频。','Famous and curious stories. Tap to read, then open Wikipedia or a video inside the pop-up.'],
h_map:['历代疆域与今日土耳其','Territory by period vs. modern Turkey'],l_map:['选择一个时期，看它的大致范围与今天土耳其国界（红色虚线）的对照。地名按那个时代的叫法标注，下表列出古今地名。疆域为示意范围，不是精确边界。','Pick a period to compare its approximate extent with today’s border (red dashes). Places are labelled with the name used at the time. Shapes are approximate.'],
h_people:['名人：维齐尔、立法者、诗人、思想家与建筑师','People: viziers, lawgivers, poets, thinkers, architects'],l_people:['从米利都的泰勒斯到奥尔罕·帕慕克。君主本人请看“君主”栏目。','From Thales of Miletus to Orhan Pamuk. Rulers are under the Rulers tab.'],
h_graph:['人物关系图','Relationship maps'],l_graph:['选择一张图，看王室、大臣、对手之间的亲属、婚姻、辅佐与敌对关系。点人名可打开详情。','Pick a map to see family, marriage, service and rivalry links. Tap a name for details.'],
h_laws:['法律、宪制与改革','Laws, constitutions and reforms'],l_laws:['从《赫梯法典》、《查士丁尼民法大全》、苏莱曼的法令，到坦志麦特、阿塔图尔克改革与历部宪法。','From the Hittite laws and Justinian’s Code to Süleyman’s kanun, the Tanzimat, Atatürk’s reforms and the constitutions.'],
h_media:['影音与图片','Videos and pictures'],l_media:['精选的英文纪录片和动画（YouTube）。在 GitHub 网页版里可以直接在页面里播放；在 Claude 预览里请点按钮在 YouTube 打开。','Selected English documentaries (YouTube). They play in the page on the GitHub version; in the Claude preview, open them on YouTube.'],
h_compare:['同一时代的土耳其、中国与世界','Turkey, China and the world at the same time'],l_compare:['每一行是安纳托利亚的一个时期，旁边列出同时存在的中国朝代和世界其他地方的大事。','Each row is an Anatolian period with the Chinese dynasties and world events of the same time.'],
h_cnlink:['中国与安纳托利亚的往来','Contacts between China and Anatolia'],h_cmptable:['对照总表','Comparison table'],
h_charts:['图表与总表','Charts and tables'],h_sources:['资料来源与说明','Sources and notes'],
search_rulers:['搜索名字、称号、事迹','Search names or deeds'],search_events:['搜索事件，例如“君士坦丁堡”“条约”','Search events'],search_people:['搜索人物，例如“锡南”“鲁米”','Search people'],
all_periods:['全部时期','All periods'],all_eras:['全部阶段','All eras'],all_cats:['全部类别','All categories'],by_time:['按时间','By date'],by_len:['在位最久','Longest reign'],
lang:['中文','中文']
};

#!/usr/bin/env python3
"""Writes joints/data.json. The text of the page lives here; each entry lists the sources that support it."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
JA = 'https://www.aisf.or.jp/~jaanus/deta/'
S = {
 # JAANUS, Japanese Architecture and Art Net Users System
 **{k: ('JAANUS, ' + t, JA + u) for k, t, u in [
  ('j.tsugite','tsugite 継手','t/tsugite.htm'),('j.shiguchi','shiguchi 仕口','s/shiguchi.htm'),('j.tsuki','tsukitsuke 突付','t/tsukitsuke.htm'),
  ('j.sogi','sogitsugi 殺継','s/sogitsugi.htm'),('j.isuka','isukatsugi いすか継','i/isukatsugi.htm'),('j.aigaki','aigaki 相欠','a/aigaki.htm'),
  ('j.koshi','koshikake 腰掛','k/koshikake.htm'),('j.ryaku','ryakukama 略鎌','r/ryakukama.htm'),('j.kanawa','kanawatsugi 金輪継','k/kanawatsugi.htm'),
  ('j.nageka','nagekakebari 投掛梁','n/nagekakebari.htm'),('j.ari','aritsugi 蟻継','a/aritsugi.htm'),('j.kari','koshikake aritsugi 腰掛蟻継','k/koshikakearitsugi.htm'),
  ('j.kama','kamatsugi 鎌継','k/kamatsugi.htm'),('j.mkama','mechigaihozotsuki kamatsugi 目違ほぞ付鎌継','m/mechigaihozotsukikamatsugi.htm'),
  ('j.noge','nogetsugi 芒継','n/nogetsugi.htm'),('j.mechi','mechigaitsugi 目違継','m/mechigaitsugi.htm'),('j.kai','kai-no-kuchitsugi 貝の口継','k/kainokuchitsugi.htm'),
  ('j.sao','saoshachitsugi 竿車知継','s/saoshachitsugi.htm'),('j.chigiri','chigiri 千切','c/chigiri.htm'),('j.hira','hirahozo 平ほぞ','h/hirahozo.htm'),
  ('j.hozo','hozo ほぞ','h/hozo.htm'),('j.wari','warikusabi 割楔','w/warikusabi.htm'),('j.jigoku','jigokuhozo 地獄ほぞ','j/jigokuhozo.htm'),
  ('j.kone','konehozo 小根ほぞ','k/konehozo.htm'),('j.ju','juuhozo 重ほぞ','j/juuhozo.htm'),('j.sage','arigata aigakihozo 蟻形相欠ほぞ','a/arigataaigakihozo.htm'),
  ('j.watari','watariago 渡腮','w/watariago.htm'),('j.neji','nejigumi 捻組','n/nejigumi.htm'),('j.ooire','ooire 大入','o/ooire.htm'),('j.arikake','arikake 蟻掛','a/arikake.htm'),
  ('j.sen','sen 栓','s/sen.htm'),('j.shachi','shachi 車知','s/shachi2.htm'),('j.kusabi','kusabi 楔','k/kusabi.htm'),('j.hagi','hagi 矧','h/hagi.htm'),('j.sane','sane 実','s/sane.htm'),
  ('j.hashi','hashibami 端喰','h/hashibami.htm'),('j.suitsuki','suitsuki arizan 吸付蟻桟','s/suitsukiarizan.htm'),('j.tome','tome 留','t/tome.htm'),('j.aridome','aridome 蟻留','a/aridome.htm'),
  ('j.eriwa','eriwa 襟輪','e/eriwa.htm'),('j.sbd','saobiki dokko 竿引独鈷','s/saobikidokko.htm')]},
 'j.shippa': ('JAANUS, shippasamitsugi 尻挟継','https://aisf.or.jp/~jaanus/deta/sOri/shippasamitsugi.htm'),
 'j.okkake': ('JAANUS, okkake daisentsugi 追掛大栓継','https://projects.mcah.columbia.edu/jaanus/node/1926'),
 'j.nagare': ('JAANUS, nagarehozo 流ほぞ','https://projects.mcah.columbia.edu/jaanus/node/2243'),
 # reference works and institutions
 'w.tsugi': ('Wikipedia, 継手','https://ja.wikipedia.org/wiki/%E7%B6%99%E6%89%8B'),
 'w.taruki': ('Wikipedia, 垂木','https://ja.wikipedia.org/wiki/%E5%9E%82%E6%9C%A8'),
 'w.kanawa': ('Wikipedia, 金輪継','https://ja.wikipedia.org/wiki/%E9%87%91%E8%BC%AA%E7%B6%99'),
 'den': ('伝統的構法の設計法検討委員会, report 5.3 on joints (2010)','http://green-arch.or.jp/dentoh/pdf/dentoh_h22_5_3.pdf'),
 'dm.daimo': ('伝統的構法データベース, 台持ち継ぎ','http://www.denmoku-db.jp/files/libs/197/201805091208474795.pdf'),
 'dm.ari': ('伝統的構法データベース, 蟻継ぎ','http://www.denmoku-db.jp/files/libs/198/201805091208507764.pdf'),
 'dm.aigaki': ('伝統的構法データベース, 相欠き仕口','http://www.denmoku-db.jp/files/libs/210/201805241741077379.pdf'),
 'aij.sao': ('日本建築学会構造系論文集 79 (695), 竿車知継手','https://www.jstage.jst.go.jp/article/aijs/79/695/79_93/_pdf'),
 'keio': ('金崎健治, Wood Joinery System, Keio University (2011)','https://fab.sfc.keio.ac.jp/paper/files/2011_kanasaki.pdf'),
 'ohm': ('木造建築の継手と仕口, Ohmsha (contents page)','https://www.ohmsha.co.jp/book/9784274069710.html'),
 'iba': ('茨城県工業技術センター研究報告 14, 建具組子','https://www.itic.pref.ibaraki.jp/publication/doc/research/s60/N14P09.pdf'),
 'takenaka': ('竹中大工道具館, 木組みの小宇宙 (Kobecco)','https://kobecco.hpg.co.jp/81176/'),
 'mono.t05': ('ものつくり WBT, 腰掛け蟻継ぎ','http://monotsukuri.net/wbt/wbt_tsugite/t0501/t0501.htm'),
 'mono.t06': ('ものつくり WBT, 小根ほぞ差し割楔締め','http://monotsukuri.net/wbt/wbt_tsugite/t0601/t0601.htm'),
 'mono.t07': ('ものつくり WBT, 腰掛け鎌継ぎ目違い付','http://monotsukuri.net/wbt/wbt_tsugite/t0701/t0701.htm'),
 'mono.t08': ('ものつくり WBT, 追掛大栓継ぎ','http://www.monotsukuri.net/wbt/wbt_tsugite/t0826/t0826.htm'),
 'k.tsugi': ('コトバンク, 継手','https://kotobank.jp/word/%E7%B6%99%E6%89%8B-99118'),
 'k.kai': ('コトバンク, 貝の口継','https://kotobank.jp/word/%E8%B2%9D%E3%81%AE%E5%8F%A3%E7%B6%99-1286852'),
 'k.jigoku': ('コトバンク, 地獄枘','https://kotobank.jp/word/%E5%9C%B0%E7%8D%84%E6%9E%98-518664'),
 'k.hozo': ('コトバンク, 枘','https://kotobank.jp/word/%E6%9E%98-630221'),
 'k.kone': ('コトバンク, 小根枘','https://kotobank.jp/word/%E5%B0%8F%E6%A0%B9%E6%9E%98-1319555'),
 'k.ju': ('コトバンク, 重枘','https://kotobank.jp/word/%E9%87%8D%E6%9E%98-1336430'),
 'k.yose': ('コトバンク, 寄せ蟻','https://kotobank.jp/word/%E5%AF%84%E3%81%9B%E8%9F%BB-654365'),
 'k.sui': ('コトバンク, 吸付桟','https://kotobank.jp/word/%E5%90%B8%E4%BB%98%E6%A1%9F-2052727'),
 'k.shachi': ('コトバンク, 車知栓','https://kotobank.jp/word/%E8%BB%8A%E7%9F%A5%E6%A0%93-2048205'),
 'k.dabo': ('コトバンク, 太枘','https://kotobank.jp/word/%E5%A4%AA%E6%9E%98-562614'),
 'kl.juji': ('建築用語, 十字目違い継ぎ','https://www.kentikulink.net/architectjiten/ag03/ag03_922.html'),
 'kl.ogi': ('建築用語, 扇ほぞ','https://www.kentikulink.net/architectjiten/ag03/ag03_261.html'),
 'kl.eriwa': ('建築用語, 襟輪小根ほぞ差し','https://www.kentikulink.net/architectjiten/ag26/ag26_135.html'),
 **{k: ('建築用語, ' + t, 'https://kenchikuyogo.com/?page_id=' + n) for k, t, n in [('y.watari','渡り顎','11887'),('y.gaki','渡り欠き','11890'),('y.neji','捻組み','8482'),
  ('y.hana','鼻栓','8981'),('y.yose','寄せ蟻','11368'),('y.sui','吸付き桟','4933'),('y.chigiri','千切り','7183'),('y.dabo','太ほぞ','6466'),('y.wari','割り楔','11912'),('y.katagi','傾き大入れ','3357'),('y.otoshi','落し蟻','2812')]},
 'tk.koshi': ('東建コーポレーション, 腰掛け蟻継ぎ','https://www.token.co.jp/estate/useful/archipedia/word.php?jid=00016&wid=29273&wdid=01'),
 'tk.ago': ('東建コーポレーション, 顎','https://www.token.co.jp/estate/useful/archipedia/word.php?jid=00015&wid=27757&wdid=01'),
 # Shimoyama Shinji, architect, on the history and use of joints
 **{k: ('下山眞司, ' + t, 'https://blog.goo.ne.jp/' + u) for k, t, u in [
  ('s.tsugi','「日本家屋構造」 継手','gooogami/e/a21e7d71e648854c3e68dcd24ca50cf5'),('s.shi','「日本家屋構造」 仕口','gooogami/e/ad79a30fe6b1961a31d9b88e41389b53'),
  ('s.ryaku','通称「略鎌」','gooogami/e/c60447e99495860955f3384faa2ba21a'),('s.kama','「鎌継ぎ」は何処へ','gooogami/e/adca5f71899b54f24a1dd7b78e001543'),
  ('s.dodai','土台の継手','ar-ss0107/e/b4749238f905f86ab3f02918207a47c7'),('s.koya','軒桁、小屋梁の継手・仕口','ar-ss0107/e/1ff1a890acba14695ffd70d76fc49ebb'),
  ('s.dosashi','胴差・梁・桁の継手、通し柱との仕口','ar-ss0107/e/302f3ee7fb3e2af9c175704715a5b953'),('s.toshi','通し柱と２階床組','gooogami/e/cdfcfeee2039ee67800b0b141508826b')]},
 's.engawa': ('下山眞司, 縁側、その各部の構造','https://ameblo.jp/archi1217ss/entry-12901203288.html'),
 # carpenters
 **{k: ('アラキ工務店, ' + t, 'https://www.kyoto-araki.jp/kyomachiya/kigumi/' + u + '.html') for k, t, u in [('a.koari','腰掛蟻継','koshiari'),('a.kokama','腰掛鎌継','koshikama'),('a.okkake','追掛大栓継','okkake'),
  ('a.kanawa','金輪継','kanawa'),('a.miya','宮島継','miyajima'),('a.isuka','四方いすか継','isuka'),('a.komi','長ほぞ込栓打','hozokomi'),('a.hana','長ほぞ鼻栓打','hozohana'),('a.shino','蟻落篠差し','arishino')]},
 'tz.kanawa': ('展開図ラボ, 金輪継ぎ','https://tenkaizulab.com/column/kanawa-tsugi/'),'tz.okkake': ('展開図ラボ, 追掛け大栓継ぎ','https://tenkaizulab.com/column/okkake-daisen/'),
 'tz.kama': ('展開図ラボ, 鎌継ぎ','https://tenkaizulab.com/column/kama-tsugi/'),
 'macs': ('マクス, 尻挟み継ぎ','https://www.macs-inc.co.jp/maruyama/foreman2-a-20180803/'),'macs2': ('マクス, 金輪継ぎと尻挟み','https://www.macs-inc.co.jp/macs/blog2/180918'),
 'totomo': ('木材継ぎ手の種類 (totomo.net)','https://totomo.net/11002-tugite.htm'),
 'hayashi': ('林建築, 目違い付き腰掛鎌継ぎ','https://www.hayashikenchiku.jp/2021/04/03/%E7%9B%AE%E9%81%95%E3%81%84%E4%BB%98%E3%81%8D%E8%85%B0%E6%8E%9B%E9%8E%8C%E7%B6%99%E3%81%8E/'),
 'marusei': ('marusei-j.co.jp, 車知継ぎ','https://www.marusei-j.co.jp/%E3%80%9C%E8%BB%8A%E7%9F%A5%E7%B6%99%E3%81%8E%E3%80%9C-%E6%97%A5%E6%9C%AC%E3%81%AE%E4%BC%9D%E7%B5%B1%E7%9A%84%E3%81%AA%E6%9C%A8%E5%B7%A5%E6%8A%80%E8%A1%93/'),
 'camp': ('継手をモチーフにした木製玩具 (Campfire)','https://camp-fire.jp/projects/532250/view'),'yawu': ('弥无元, 四方蟻継のモデル','https://blog-yawugen.cocolog-nifty.com/blog/2019/05/post-52d858.html'),
 'wata': ('渡邉邸改新日記, 四方かま継手','https://watanabetei.sakura.ne.jp/nikki.html'),'kumikiya': ('kumikiya.com, 四方鎌継ぎ','https://www.kumikiya.com/single-post/2019/06/08/%E3%80%8C%E5%9B%9B%E6%96%B9%E9%8E%8C%E7%B6%99%E3%81%8E%E3%80%8D%E3%81%A8%E3%80%8C%E4%B8%8D%E5%8F%AF%E8%83%BD%E5%9B%9B%E6%96%B9%E9%8E%8C%E7%B6%99%E3%81%8E%E3%80%8D'),
 'jomo': ('上毛新聞, 三山春秋 2025/2/11','https://www.jomo-news.co.jp/articles/-/609888'),'homepro': ('ホームプロ, 住まいを支える「ほぞ」','https://www.homepro.jp/wafu/wafu-basic/773/'),'mochi': ('mochizuki-komuten.co.jp, 婆娑羅継ぎ','https://mochizuki-komuten.co.jp/2024/07/%E5%A9%86%E5%A8%91%E7%BE%85%E7%B6%99%E3%81%8E/'),
 'kawa': ('カワカミ ユキヲ, 柱の根継ぎ','https://note.com/kominkanist/n/nab9e417a716b'),
 'nagai': ('永井昭夫建築設計事務所, 長ほぞ込み栓打ち','https://nagai-sekkei.com/4-f190.html'),'hori': ('堀伸太, 貫を入れる','https://note.com/shinta_hori/n/n5c069fd99f55'),
 'matsui': ('matsui-ikuo.jp, 折置組','https://matsui-ikuo.jp/blog/%E3%80%8C%E6%8A%98%E7%BD%AE%E7%B5%84%E3%80%8D%E3%81%AE%E7%9C%9F%E5%AE%9F'),
 'heisei': ('平成建設大工ブログ, 捻組','http://blog.heiseikensetu.co.jp/blog/carpenter/310'),'benriya': ('べんりや日記, 傾木大入れ短ホゾ差し','https://blog.goo.ne.jp/sumaino_benriya/e/9f80c273ea50df46ca8971934e15d194'),
 'tori': ('torisumi.net, プレカットの加工内容','https://www.torisumi.net/news/1892/'),'ishi': ('イシモク, 雇い臍車知栓継ぎ','https://suginoie.jp/report/post-1225/'),
 'kyoto': ('京町家用語集, 大入れ','http://sugiitakunn.blog.shinobi.jp/%E3%81%8A/%E5%A4%A7%E5%85%A5%E3%82%8C%E3%81%A8%E3%81%AF%EF%BC%9F%EF%BC%88%E3%81%8A%E3%81%8A%E3%81%84%E3%82%8C%EF%BC%89'),
 'kyonet': ('京町家net, 栓、車知、楔','http://www.kyomachiya.net/library/yogo/sen.html'),'suke': ('suke-dachi.jp, 相欠き','https://media.suke-dachi.jp/glossary/work-name/halving-joint'),
 # cabinet makers
 'r2': ('kagunosato, はぎ手','https://plaza.rakuten.co.jp/kagunosato/diary/201401070000/'),'r3': ('kagunosato, 仕口','https://plaza.rakuten.co.jp/kagunosato/diary/201401240000/'),'r4': ('kagunosato, 組み手','https://plaza.rakuten.co.jp/kagunosato/diary/201402030000/'),
 'terra': ('sf-terra.co.jp, 木材の接合方法','http://www.sf-terra.co.jp/interior/mame/other/56/'),
 'kd': ('kagu-diy, 木材の基本的な継ぎ方５８個','https://kagu-diy.com/diy/mokkou/setugou'),'kd1': ('kagu-diy, 本実はぎ','https://kagu-diy.com/diy/setugo/setu1'),'kd3': ('kagu-diy, 蟻形相欠き継ぎ','https://kagu-diy.com/diy/setugo/setu3'),'kd5': ('kagu-diy, 大入れ継ぎ','https://kagu-diy.com/diy/setugo/setu5'),'kd7': ('kagu-diy, 雇ざね留めつぎ','https://kagu-diy.com/diy/setugo/setu7'),'kd9': ('kagu-diy, 刻み組みつぎ','https://kagu-diy.com/diy/setugo/setu9'),
 **{k: ('半布里工房, ' + t, 'https://www.haburikobo.com/knowledge/k00' + n + '.htm') for k, t, n in [('h.ari','蟻組み接ぎ','07'),('h.tome','留形隠し蟻組み接ぎ','08'),('h.yatoi','雇い実接ぎ','15'),('h.sui','吸い付き桟','17'),('h.yose','寄せ蟻','21'),('h.kumi','ほぞ接ぎ・組接ぎ手','33'),('h.jigoku','地獄ほぞ','43'),('h.ten','天秤差し','64')]},
 'inf': ('木木木の工房 INFINITY, glossary','https://infinity-00.com/free/glossary'),
 **{k: ('INFINITY, ' + t, 'https://infinity00.amebaownd.com/posts/' + n) for k, t, n in [('i.tsutsumi','包み接ぎ','7076478'),('i.tsari','包蟻','7076280'),('i.oire','大入れ接ぎ','6723319'),('i.arare','あられ組接ぎ','6710992'),('i.hashi','端ばめ接ぎ','7076590'),('i.tome','留め接ぎ','8669065'),('i.aigaki','相欠き接ぎ','14076567')]},
 'kiko': ('ki-kobo, 三枚・五枚・あられ組み接','https://blog.goo.ne.jp/ki-kobo/e/cd23ec87efd5fd07d84191aa7c153625'),'kiri': ('kiri-shimizu.com, 伝統的な仕口・組手','https://www.kiri-shimizu.com/fitting/'),
 'coord': ('家具の組み方の違い','https://www.coordinatekagu.jp/c/oyakudati/oyakudati_choose/kumikata'),
 'isamu': ('isamu-f, 端ばめ接ぎ','https://isamu-f.com/edge-fit/'),'isamu2': ('isamu-f, 片胴付き追い入れ接ぎ','https://isamu-f.com/oss-dadojoint/'),'isamu3': ('isamu-f, 棚板の接合','https://isamu-f.com/joiningmethod-2/'),
 'mishow.h': ('mishow-ww.com, 端嵌め','http://mishow-ww.com/wordpress/tag/%E7%AB%AF%E5%B5%8C%E3%82%81/'),'mishow.m': ('mishow-ww.com, 水組の試作','http://mishow-ww.com/wordpress/woodwork/mizukumi/'),'mishow.s': ('mishow-ww.com, 三方留めの練習','http://mishow-ww.com/wordpress/woodwork/sanpoudome/'),
 'teruo': ('もかげら, 水組','https://teruogarag.exblog.jp/14989569'),'mm': ('Atelier MM, 留め継ぎ補強','http://www7a.biglobe.ne.jp/~atelier_mm/j38.htm'),
 'yuh': ('工房通信 悠悠, 車知栓による三方留','https://koubou-yuh.com/blog/?p=10214'),'yuh.m': ('工房通信 悠悠, 面腰・蛇口','https://koubou-yuh.com/blog/?p=7638'),'yuh.j': ('工房通信 悠悠, 蛇口（馬乗り）','https://koubou-yuh.com/blog/?p=5762'),'furusu': ('furusu.jp, 面腰という仕口','https://furusu.jp/blog/archives/317'),
 'maca': ('車知留をやってみた','https://macaron.makiwarist.tokyo/2022/03/28/1089/'),'diyie': ('木工の継手 代表的な18種','https://diy-ie.com/ch-wood-fittings-types.html'),
 'wood': ('木工の継手と仕口 (contents page)','https://wood.jp/bk/2008-2/book2008-2-1371.html'),'naname': ('斜め組接ぎ (video)','https://www.youtube.com/watch?v=6HkW23143uw'),
 'tettyou': ('徹釣の隠し部屋, 組子の基本','https://www.tettyou.com/%E6%89%8B%E5%B7%A5%E8%8A%B8/%E7%B5%84%E5%AD%90%E7%B4%B0%E5%B7%A5/%E5%9F%BA%E6%9C%AC/'),'abe': ('阿部興業, 麻の葉','https://www.abekogyo.co.jp/news/blog/kumikoasanoha/'),
 'shoku': ('組子の製作工程','https://shokunin.site/volume/kumiko/process'),'tategu': ('tategucafe, 地獄組','https://tategucafe.exblog.jp/37899235/'),'shira': ('白石建具店, 地獄組','https://shiraishi-tategu.com/work/6507.html'),
}
T = []; E = []
def fam(id, ja, ro, en): T.append(dict(id=id, ja=ja, ro=ro, en=en, groups=[]))
def grp(id, ja, ro, en): T[-1]['groups'].append(dict(id=id, ja=ja, ro=ro, en=en))
def e(id, ja, kana, ro, en, use, how, force, src, also=(), var='', model=True, why='', unsure='', see=None):
    d = dict(id=id, ja=ja, kana=kana, ro=ro, en=en, group=T[-1]['groups'][-1]['id'], also=list(also), use=use, how=how, force=force)
    if var: d['variants'] = var
    d['model'] = see or (id if model else None)
    if see: d['shownIn'] = see
    if not d['model']: d['noModel'] = why
    if unsure: d['uncertain'] = unsure
    d['sources'] = [dict(title=S[k][0], url=S[k][1]) for k in src.split()]
    assert d['model'] or why, id
    E.append(d)
NOFORM = 'The sources name its parts but not closely enough to build from.'

# ---------------------------------------------------------------- 継手
fam('tsugite', '継手', 'tsugite', 'end to end')
grp('butt', '突付け・殺ぎ', 'tsukitsuke, sogi', 'butts and scarfs')
e('tsukitsuke-tsugi','突付継ぎ','つきつけつぎ','tsukitsuke-tsugi','butt joint','Rafters and other light timber, always over a support.','The two ends are cut square and pushed together. Nothing in the wood holds them; a nail or a plate must.','Carries only pressure along the timber.','w.taruki j.tsuki')
e('sogi-tsugi','殺ぎ継ぎ','そぎつぎ','sogi-tsugi','plain scarf','Rafters and light trim.','Both ends are cut at the same slant and laid one on the other. A nail goes in from above.','The slant gives the ends more surface to share, but the joint is only for light timber.','j.sogi w.taruki',['殺継','削ぎ継ぎ','sogitsugi'])
e('isuka-tsugi','いすか継ぎ','いすかつぎ','isuka-tsugi','crossbill scarf','Ceiling battens and other thin pieces seen from two or three sides.','Each end is split down the middle and its two halves are cut at opposite slants, like the crossed bill of the bird it is named after. The ends push together lengthwise. JAANUS adds a key.','The crossed slants stop the pieces shifting up, down or sideways. It is weak in tension.','j.isuka a.miya totomo',['鶍継ぎ','交喙継ぎ','isukatsugi'],'平いすか (flat) and 四方いすか (four-sided) are listed too.')
e('shiho-isuka-tsugi','四方いすか継ぎ','しほういすかつぎ','shihō-isuka-tsugi','four-sided crossbill scarf','Pieces that are seen from all sides.','A crossbill scarf worked so that the crossed slants show on all four faces.','','a.isuka keio',['四面いすか継ぎ'],model=False,why=NOFORM,unsure='The two sources give the name and little about the cut.')
e('miyajima-tsugi','宮島継ぎ','みやじまつぎ','miyajima-tsugi','Miyajima scarf','Ceiling battens that show three faces.','A change on the crossbill scarf. From below, the crossbill shows a stepped line; this one shows a plain straight butt. JAANUS describes three faces, oblique cuts and a key.','','a.miya j.isuka',model=False,why='The sources describe how it looks from outside, but not the cut inside.')

grp('lap', '相欠き・略鎌', 'aikaki, ryakukama', 'laps and hooked laps')
e('aikaki-tsugi','相欠き継ぎ','あいかきつぎ','aikaki-tsugi','half-lap splice','Light members that lie on a support.','Half the depth is cut from each end and the two halves are laid together.','Simple, but each timber keeps only half its section, and nothing resists a pull.','w.tsugi j.aigaki',['相欠継','aigaki'])
e('koshikake-tsugi','腰掛け継ぎ','こしかけつぎ','koshikake-tsugi','seat lap','Floor joists. More often it is one part of a larger joint.','One timber ends in a short seat and the other sits on it. The lap is shorter and shallower than a half lap.','Holds the upper timber up. It does nothing against a pull, so a dovetail or gooseneck is usually added.','j.koshi j.tsugite den',['腰掛継','敷面'])
e('ryakukama-tsugi','略鎌継ぎ','りゃくかまつぎ','ryakukama-tsugi','hooked lap','Tie beams that run through posts. The joint is placed inside the post.','A long lap whose sloping faces step in the middle, so each half hooks behind the other. One drops onto the other; the post and its wedges then keep them together. The name means half a gooseneck.','The hook resists a pull. It can still lift apart, which the post prevents.','j.ryaku s.ryaku keio',['追掛け継ぎ','okkake-tsugi','鉤型付きの相欠き'],'追掛け継ぎ is the plain long form without pins.')
e('okkake-daisen-tsugi','追掛け大栓継ぎ','おっかけだいせんつぎ','okkake daisen-tsugi','hooked scarf with two pins','Purlins, eave beams and floor girders, where the splice must work like one timber.','Two matching halves with upright hooked faces. The upper one is lowered from above. The middle step leans about one in ten, so the last of the drop pulls the shoulders tight. Two hardwood pins then go through from the side.','Resists pull and bending better than almost any other splice. In one set of tests its average breaking load was above that of kanawa-tsugi, though the test pieces differed in size.','a.okkake mono.t08 tz.okkake j.okkake',['追掛大栓継','おいかけだいせんつぎ'])
e('kanawa-tsugi','金輪継ぎ','かなわつぎ','kanawa-tsugi','keyed scarf with T-shaped tongues','New feet for old posts, and sills, wall plates and eave purlins.','Two identical halves. They are laid together a little apart and then pushed lengthwise, so the T-shaped tongue on each tip enters the other piece. That opens a square hole in the middle, and a key driven through it locks everything.','Strong in every direction while the key is in. The tongues stop the tips from twisting open.','w.kanawa j.kanawa a.kanawa tz.kanawa',['金輪継','kanawatsugi'],'隠し金輪継ぎ hides the joint on two faces.')
e('shippasami-tsugi','尻挟み継ぎ','しっぱさみつぎ','shippasami-tsugi','keyed scarf with hidden tongues','Post repairs, beams and sills, where the joint should show a clean line.','Close to kanawa-tsugi, but the tongues are set inside the timber and do not show on the faces. The halves can be brought in from the side, pushed together and locked with a key in the middle.','Carpenters rate it about equal to kanawa-tsugi.','macs macs2 totomo j.shippa',['尻挟継','しりばさみつぎ','shiribasami-tsugi'],unsure='Sources differ on the shape of the tongue. Here it is a plain hidden block.')
e('kakushi-kanawa-tsugi','隠し金輪継ぎ','かくしかなわつぎ','kakushi kanawa-tsugi','hidden keyed scarf','Shop-front sills and edge beams, where two faces are seen and two are hidden.','A kanawa-tsugi arranged so that its key and steps fall on the hidden faces. It is locked with a pin.','','totomo den ohm',model=False,why='The sources say where it is used and how it is locked, but not the exact cut.')
e('daimochi-tsugi','台持ち継ぎ','だいもちつぎ','daimochi-tsugi','long bearing scarf','Large roof beams, always above a post or another beam.','The lower timber carries the upper one on a long sloping face. Two loose hardwood tenons stand in that face and stop it sliding. Small tongues at the tips stop it twisting. The upper timber drops straight on.','Good under load from above, and that load keeps it closed. Where no post stands on it, bolts are used.','s.koya dm.daimo j.nageka',['台持継','daimochitsugi'])
e('hako-daimochi-tsugi','箱台持ち継ぎ','はこだいもちつぎ','hako daimochi-tsugi','box bearing scarf','The same places as the hidden kanawa-tsugi.','Closed with shachi keys driven from the one hidden side, where the hidden kanawa-tsugi uses a pin.','','totomo ohm',model=False,why='The sources say how it is locked, but not how it is cut.')

grp('head', '蟻・鎌', 'ari, kama', 'dovetails and goosenecks')
e('ari-tsugi','蟻継ぎ','ありつぎ','ari-tsugi','dovetail splice','Boards, furniture and door frames. In heavy timber it is joined with a seat.','A flared tail on one end drops into a matching socket in the other.','Resists a light pull. It can be lifted out the way it went in.','j.ari dm.ari',['蟻継','aritsugi'])
e('koshikake-ari-tsugi','腰掛け蟻継ぎ','こしかけありつぎ','koshikake ari-tsugi','seated dovetail','Sills, floor beams and roof purlins.','The upper half ends in a dovetail, the lower half in a seat. The second timber drops from above; the seat carries it and the tail holds it.','Only the dovetail resists a pull, so it is weaker than the gooseneck.','j.kari a.koari mono.t05 tk.koshi',['腰掛蟻継','koshikakearitsugi'])
e('kama-tsugi','鎌継ぎ','かまつぎ','kama-tsugi','gooseneck splice','Ties and purlins. It is known from the seventh century.','A long neck ends in a wider head shaped like a blunt arrow. It drops into a socket of the same shape.','The shoulders of the head resist a pull better than a dovetail does.','j.kama s.kama',['鎌継','kamatsugi','蛇頭'])
e('koshikake-kama-tsugi','腰掛け鎌継ぎ','こしかけかまつぎ','koshikake kama-tsugi','seated gooseneck','Sills, purlins and eave beams. Still common in houses.','The gooseneck in the upper half drops into its socket while the lower half rests on a seat. The shoulders of the head lean slightly, so the last of the drop draws the ends together. The neck and head are usually 120 to 180 mm long.','Better in tension than the seated dovetail, weaker than the hooked scarfs.','a.kokama s.dodai tz.kama',['腰掛鎌継','敷面鎌継ぎ'])
e('mechigai-koshikake-kama-tsugi','目違い付き腰掛け鎌継ぎ','めちがいつきこしかけかまつぎ','mechigai-tsuki koshikake kama-tsugi','seated gooseneck with stub tongue','Sills and purlins that might twist as they dry.','A seated gooseneck with a small upright tongue on the seat side. The tongue enters a groove in the lower half of the other timber.','The tongue stops the lower halves from twisting out of line.','mono.t07 hayashi j.mkama s.dodai',['腰掛け鎌継ぎ目違い付'])
e('noge-tsugi','芒継ぎ','のげつぎ','noge-tsugi','gooseneck with a scarfed edge','The eave member called kayaoi.','A gooseneck joined with a stub tongue and a slanted edge. 芒 is the slanted part and 鎌 the gooseneck.','','j.noge keio ohm',['茅負鎌継','nogetsugi'],model=False,why=NOFORM)

grp('tongue', '目違い', 'mechigai', 'stub tongues')
e('mechigai-tsugi','目違い継ぎ','めちがいつぎ','mechigai-tsugi','stub-tongue splice','Long trim such as the rail nageshi, and as a part of other joints.','A short upright tongue on one end enters a socket in the other. They push together lengthwise.','Keeps the faces level and resists twist. It does not resist a pull.','j.mechi k.tsugi den',['目違継'],'両目違い has a tongue on each side.')
e('kaneore-mechigai-tsugi','矩折れ目違い継ぎ','かねおれめちがいつぎ','kaneore mechigai-tsugi','L-shaped stub tongue','The rail nageshi.','The tongue is bent into an L, so one short joint holds two directions.','Resists shifting and twist, not a pull.','j.mechi den',['鉤形目違い'])
e('hako-mechigai-tsugi','箱目違い継ぎ','はこめちがいつぎ','hako mechigai-tsugi','box stub tongue','Trim seen from two or three sides.','The tongue is a hollow, three-sided box. A shachi key driven from the hidden side draws the ends together.','Resists twist.','totomo k.tsugi den',model=False,why='The shape of the tongue is described, but not where the hidden key runs.')
e('juji-mechigai-tsugi','十字目違い継ぎ','じゅうじめちがいつぎ','jūji mechigai-tsugi','cross-shaped stub tongue','The rail nageshi, and new feet for posts.','A tongue in the shape of a cross enters a cross-shaped socket.','The cross resists twist and shifting both ways. It does not resist a pull.','kl.juji k.tsugi den',['十文字目違い'])
e('kainokuchi-tsugi','貝の口継ぎ','かいのくちつぎ','kai-no-kuchi-tsugi','quartered pillar splice','Very tall pillars, above all the centre pillar of a pagoda.','The end of each pillar is quartered. Two opposite quarters stand out and two are cut away, with a raised lip at the tips. The upper pillar is lowered straight onto the lower.','Resists twist well. Weak against a pull, so on pagodas iron bands or boards are put around it.','j.kai k.kai',['貝の口継'])

grp('rod', '竿・雇い', 'sao, yatoi', 'rods and loose pieces')
e('sao-shachi-tsugi','竿車知継ぎ','さおしゃちつぎ','sao shachi-tsugi','rod splice with shachi keys','Beams and ties that must be drawn tight.','A long narrow rod on one timber lies in a slot in the other. Two thin hardwood keys, shachi, are driven in at an angle across the edges of the rod.','The slanted keys pull the shoulders together and hold them against a pull.','j.sao marusei aij.sao',['竿シャチ継ぎ','車知継ぎ','saoshachitsugi'])
e('chigiri-tsugi','千切り継ぎ','ちぎりつぎ','chigiri-tsugi','butterfly key splice','Boards and timbers joined end to end.','The ends butt. A separate key, wide at both ends and narrow in the middle, is let into both from above.','The key resists a light pull.','j.chigiri keio',['千切継','契り'],'蟻形 is the butterfly shape. 杵形 is shaped like a pestle.')
e('yatoi-kama-tsugi','雇い鎌継ぎ','やといかまつぎ','yatoi kama-tsugi','loose gooseneck splice','Used where cutting a neck from the timber itself would waste wood.','The gooseneck is a separate hardwood piece let into both ends.','','den keio',model=False,why=NOFORM,unsure='The committee report names it in a list and gives no shape.')
e('soegi-tsugi','添え木継ぎ','そえぎつぎ','soegi-tsugi','splint joint','Simple or temporary splices.','The ends butt and a board is fixed along the side, now usually with bolts.','','j.tsugite w.tsugi',['添え板継ぎ','soegi itatsugi','添え板ボルト継'],model=False,why='It is held by nails or bolts, not by a cut in the wood.')

grp('post', '柱の継手', 'hashira no tsugite', 'splices for posts')
e('shiho-ari-tsugi','四方蟻継ぎ','しほうありつぎ','shihō ari-tsugi','four-faced dovetail','Square posts, and as a puzzle.','Every face shows a dovetail, which looks impossible. Inside, two dovetailed rails run from corner to corner, so the pieces slide together at 45 degrees.','Resists a pull along the post. It is held by weight and a tight fit.','camp yawu',['四方蟻継'])
e('shiho-kama-tsugi','四方鎌継ぎ','しほうかまつぎ','shihō kama-tsugi','four-faced gooseneck','Square posts.','Two gooseneck rails run diagonally through the post. All four faces show the same gooseneck, and the pieces slide in along the diagonal.','Resists a pull along the post.','wata kumikiya camp',['四方鎌継','四方かま継手'])
e('otemon-tsugi','大阪城大手門控柱の継手','おおさかじょうおおてもんひかえばしらのつぎて','Ōsaka-jō Ōtemon hikae-bashira no tsugite','Osaka castle gate post joint','The repaired foot of a post at the main gate of Osaka castle. Accounts date the repair to 1923.','Two opposite faces show a dovetail and the other two a slanted scarf. No direction of assembly can be guessed from outside. X-rays in 1983 showed the inside.','','jomo homepro mochi',['婆娑羅継ぎ','basara-tsugi','独鈷組み'],model=False,why='The accounts agree on the outside, but the X-ray drawing of the inside was not available.',unsure='The popular names are recent and not agreed.')
e('hako-tsugi','箱継ぎ','はこつぎ','hako-tsugi','box splice for posts','New feet for posts whose faces are all seen.','Each piece loses half its section along the diagonal, so a plain line shows on the faces. Shachi keys in the middle hold it.','','kawa keio',model=False,why=NOFORM)

# ---------------------------------------------------------------- 仕口
fam('shiguchi', '仕口', 'shiguchi', 'at an angle')
grp('hozo', 'ほぞ', 'hozo', 'tenons')
e('tan-hozo','短ほぞ差し','たんほぞさし','tan-hozo-sashi','short tenon','Posts on sills and under beams.','A short flat tenon drops into a shallow mortise.','Keeps the post in place. It does not resist lifting, so houses now add metal straps.','j.hira nagai',['短枘','平ほぞ','hirahozo'])
e('naga-hozo-komisen','長ほぞ差し込栓打ち','ながほぞさしこみせんうち','naga-hozo-sashi komisen-uchi','long tenon with draw pin','Posts to sills and posts to beams.','A long tenon goes deep into the other timber. A square hardwood pin through both holds it.','The pin resists lifting. Strength depends on the pin and on the wood behind it.','a.komi nagai j.sen',['長枘','込み栓','縫栓'])
e('naga-hozo-hanasen','長ほぞ差し鼻栓打ち','ながほぞさしはなせんうち','naga-hozo-sashi hanasen-uchi','through tenon with nose pin','Beams into posts, mostly in farmhouses.','The tenon passes through the post and stands out on the far side. A tapered pin through that nose bears on the post.','Driving the pin pulls the beam tight, and it can be tightened again later.','a.hana y.hana j.sen',['鼻栓'])
e('wari-kusabi','割り楔締めほぞ','わりくさびじめほぞ','wari-kusabi','wedged through tenon','Sill corners, tie beams, lattice doors and furniture.','The mortise widens towards the far side. Once the tenon is through, wedges driven into saw cuts in its end spread it to fill the space.','The spread tenon cannot pull back. It is not meant to be taken apart; here the wedges come out so you can see them.','j.wari y.wari s.dosashi',['割楔','割りくさび'])
e('jigoku-hozo','地獄ほぞ','じごくほぞ','jigoku-hozo','blind wedged tenon','Hanging struts, chair arms and other places where no end grain should show.','The mortise is blind and wider at the bottom. Wedges are set in the end of the tenon first. As the tenon goes home, the bottom of the mortise drives them in and the tenon spreads.','It cannot be undone, and there is one chance to get it right. The name means hell tenon. Here it opens only so you can look inside.','k.jigoku j.jigoku h.jigoku',['地獄枘','地獄楔'])
e('ogi-hozo','扇ほぞ','おうぎほぞ','ōgi-hozo','fan-shaped tenon','The foot of corner posts, at the end of a sill.','The tenon is a trapezium in plan instead of a rectangle.','The shape leaves more wood at the end of the sill.','kl.ogi j.hozo',['扇枘','ougihozo'],unsure='Which way the wide end faces is not stated. Here it faces into the sill.')
e('kone-hozo','小根ほぞ','こねほぞ','kone-hozo','haunched tenon','Beams to corner posts, sill corners and door frames.','A full tenon beside a shorter step, the haunch. The short part leaves wood near the end of the other piece.','Resists twist better than a narrow tenon alone. It is often finished with a wedge or a pin.','j.kone k.kone mono.t06',['小根枘','小根付きほぞ','konehozo'])
e('nimai-hozo','二枚ほぞ','にまいほぞ','nimai-hozo','twin tenon','Door rails and wide members.','Two thin tenons side by side enter two mortises.','Twice the glue surface, and less twist.','j.hozo k.hozo diyie',['二枚枘','nimaihozo'])
e('ju-hozo','重ほぞ','じゅうほぞ','jū-hozo','stacked tenon','The head of a post where a beam and a purlin cross on top of it.','A smaller tenon stands on a larger one. The larger holds the beam, the smaller reaches on into the purlin above. Beam and purlin are notched over each other.','Ties three timbers with one post. As the wood dries the tenon can loosen.','k.ju j.ju matsui',['重枘','二重ほぞ','juuhozo'])
e('eriwa-kone-hozo','襟輪小根ほぞ差し','えりわこねほぞさし','eriwa kone-hozo-sashi','haunched tenon with collar','Outer corners of the sill.','A haunched tenon with a shallow collar housed into the other timber.','','kl.eriwa j.eriwa',['襟輪ほぞ'],model=False,why=NOFORM)
e('nagare-hozo','流れほぞ','ながれほぞ','nagare-hozo','slanted tenon','The end of a beam.','A tenon cut at a slant on the end of a beam. A saddle-shaped kind is called 鞍掛ほぞ.','','j.nagare',['流ほぞ','nagarehozo'],model=False,why=NOFORM,unsure='Only one source found.')

grp('nuki', '貫', 'nuki', 'ties through posts')
e('toshi-nuki','通し貫と楔','とおしぬきとくさび','tōshi-nuki to kusabi','through tie with wedges','Walls of temples and houses, where ties run through rows of posts.','The slot in the post is a little taller than the tie, so the tie passes easily. Wedges driven in from both sides then press it down.','Friction and pressure on the wood let the frame lean and return. The wedges can be driven again when they loosen.','hori s.ryaku j.kusabi',['貫','nuki'])
e('sage-kama','下げ鎌','さげかま','sage-kama','dropped hook tenon','Ties into posts, at the end of a wall.','The underside of the tenon is cut like half a dovetail. It enters high, drops onto the sloping floor of the mortise, and a wedge above keeps it down.','Resists a pull as long as the wedge is in.','j.sage den',['下鎌','落とし鎌','sagekama'],'上げ鎌 is the same joint turned over.')

grp('cross', '相欠き・渡り', 'aikaki, watari', 'laps and crossings')
e('aikaki','相欠き','あいかき','aikaki','cross lap','Lattices, frames and crossing beams.','Half the depth is cut from each piece where they cross, and one drops into the other. The faces end up level.','Each piece loses half its strength at the cut. In a lattice, many crossings pressed together resist sway.','j.aigaki dm.aigaki suke',['相欠','合い欠き','aigaki','十字相欠き'],'The same cut is used for corners (矩) and tees (丁字).')
e('arigata-aikaki','蟻形相欠き','ありがたあいかき','arigata aikaki','dovetail lap','Tees and corners in frames.','A half lap whose tongue widens like a dovetail. It drops in from above.','The flare resists a sideways pull, which a plain lap does not.','kd3 suke i.aigaki',['蟻形相欠き継ぎ'])
e('watari-ago','渡り顎','わたりあご','watari-ago','cogged crossing','Roof beams on eave beams, and floor joists on girders.','The lower timber has shallow notches at both edges and the upper one a wide notch below. They lock over the ridge that is left.','The lower timber loses little wood, so it stays strong, and the crossing cannot slide either way. It does not resist lifting.','j.watari y.watari tk.ago',['渡腮','渡りあご','watariago'],'渡り顎蟻掛け adds a dovetail.')
e('watari-gaki','渡り欠き','わたりがき','watari-gaki','notched crossing','Light joists over a beam.','Only the upper timber is notched. It sits over the whole width of the lower one.','The upper timber is weakened, and nothing stops it sliding along the lower one. The cogged crossing is preferred.','y.gaki y.watari j.watari',['渡欠','watarikaki'])
e('neji-gumi','捻組','ねじぐみ','neji-gumi','twisted crossing','Eave purlins that cross at the corner of a building, under the hip rafter.','The meeting faces are cut on a twist, so both purlins share the load of the hip rafter.','','j.neji y.neji heisei',['捻子組','ねじ組','nejigumi'],model=False,why='The twisted faces need a drawing. None of the sources read gave their angles.')

grp('ire', '大入れ・蟻掛け', 'ōire, ari-kake', 'housings and beam dovetails')
e('o-ire','大入れ','おおいれ','ōire','housing','Beams into posts or girders.','The whole end of the beam enters a shallow recess.','The recess carries the load down. A pin or dovetail is needed against a pull.','j.ooire kyoto',['追入れ','おいいれ','ooire'])
e('katagi-o-ire-hozo','傾ぎ大入れほぞ差し','かたぎおおいれほぞさし','katagi ōire hozo-sashi','sloped housing with tenon','Floor girders into tall posts.','The shoulder of the beam slopes, so only its lower part enters the post. A tenon behind it holds the line.','The sloped foot carries the full load of the beam, and the post loses little wood. Bolts or a pin are needed against a pull.','y.katagi benriya s.dosashi j.ooire',['傾木大入れ','傾き大入れ','かしぎおおいれ','kashigi ōire'])
e('ari-kake','蟻掛け','ありかけ','ari-kake','lapped beam dovetail','Sills and floor joists meeting the side of another timber.','The upper half of the beam end laps onto a bench and ends in a dovetail. It drops in from above.','Resists a pull. The other beam loses wood only from half its side.','j.arikake s.shi',['蟻掛','arikake'])
e('o-ire-ari-kake','大入れ蟻掛け','おおいれありかけ','ōire ari-kake','housed beam dovetail','Small beams into large ones.','The full end of the beam enters a shallow recess, with a dovetail beyond it. It drops in from above.','The recess carries the load and the dovetail resists the pull. The larger beam loses more wood.','j.arikake den tori',['大入蟻掛'])
e('kabuto-ari-kake','兜蟻掛け','かぶとありかけ','kabuto ari-kake','helmet dovetail','Roof beams on top of an eave beam.','The dovetail drops into the eave beam while the upper part of the roof beam covers it. The covered end is said to look like a helmet.','Common, but the end of the roof beam is cut deeply. As it dries the dovetail loosens, so metal ties are advised.','s.koya j.arikake tori',['兜蟻','京呂蟻掛'])

grp('sashi', '寄せ蟻・篠差し', 'yose-ari, shinosashi', 'hung and sliding dovetails')
e('yose-ari','寄せ蟻','よせあり','yose-ari','sliding dovetail with relief hole','Struts that hang a lintel, and cleats on boards.','The tail goes into a wider hole beside its seat and is then slid along, under the edges of the groove.','Resists a pull straight out, and shows nothing once the hole is covered.','k.yose y.yose h.yose',['送り蟻','okuri-ari','送り寄せ蟻','yoseari'],unsure='One source treats 落し蟻 as the same joint. Another describes that as a separate, drop-in dovetail.')
e('shinosashi-ari','篠差し蟻','しのさしあり','shinosashi ari','dovetail with bamboo slips','Struts under a veranda beam or over a lintel.','The hole is as wide as the foot of the tail, so the tail goes straight in. Thin slips, shino, are then pushed in from the side to fill the space beside it.','The slips act as wedges, and the tail cannot come back out until they are removed.','s.engawa a.shino den',['蟻落とし篠差し','ari-otoshi shinosashi'])

grp('hikidokko', '竿差し・雇いほぞ', 'sao-zashi, yatoi-hozo', 'beams drawn to a post')
e('sao-shachi-sashi','竿車知継ぎ（柱）','さおしゃちつぎ','sao shachi-tsugi, through a post','rod through a post with shachi keys','Two girders meeting at a tall post.','A rod cut on one beam passes through the post and into a slot in the beam opposite. Shachi keys driven beside the rod draw both beams against the post.','Holds the beams through the post, so they act together.','s.toshi aij.sao k.shachi',['二方差し','nihō-zashi','竿シャチ継ぎ'])
e('yatoi-hozo-shachi','雇いほぞ車知栓継ぎ','やといほぞしゃちせんつぎ','yatoi-hozo shachisen-tsugi','loose tenon with shachi keys','Beams or lintels meeting at a post, when they are too short to have a rod cut on them.','A separate hardwood tenon goes through the post and into both beams. Keys on each side pull them in.','Draws both beams tight. It can be opened again by taking out the keys.','ishi s.toshi keio',['引独鈷','hikidokko','ひきどっこ','雇い竿シャチ継ぎ'])
e('shiho-zashi','四方差し','しほうざし','shihō-zashi','four beams into one post','A tall post inside a house, with girders on all four sides.','Rods or tenons from the four sides pass each other at different heights. Two and three sides are called 二方差し and 三方差し.','The post is cut from all sides. A post of at least 120 mm is asked for, and 135 to 150 mm is better.','s.toshi s.dosashi',['三方差し','sanpō-zashi'],model=False,why='It is an arrangement of other joints, and its heights change from house to house.')

# ---------------------------------------------------------------- 矧ぎ
fam('hagi', '矧ぎ', 'hagi', 'board to board')
grp('edge', '板矧ぎ', 'ita-hagi', 'edge to edge')
e('imo-hagi','芋矧ぎ','いもはぎ','imo-hagi','plain edge joint','Table tops and panels.','Two straight edges are planed to fit and glued.','All its strength is in the glue.','r2 kd',['すり合わせ矧ぎ','平矧ぎ','surawase-hagi'])
e('aijakuri-hagi','合決り矧ぎ','あいじゃくりはぎ','aijakuri-hagi','shiplap','Ceilings and wall boards.','Half the thickness is cut from each edge, and the edges overlap.','Hides the gap when boards shrink. It holds nothing by itself.','j.hagi r2',['相欠き矧ぎ','合决','違矧'])
e('honzane-hagi','本実矧ぎ','ほんざねはぎ','honzane-hagi','tongue and groove','Floors and panels.','A tongue along one edge enters a groove along the other. The tongue is about a third of the thickness.','Keeps the boards level while letting them move in width.','j.sane r2 kd1',['本核矧ぎ','実矧','sanehagi'])
e('yatoizane-hagi','雇い実矧ぎ','やといざねはぎ','yatoizane-hagi','loose tongue','Panels and table tops.','Both edges are grooved and a separate strip, usually hardwood, joins them.','Saves the width that a cut tongue would use.','j.hagi r2 h.yatoi',['雇い核矧ぎ','雇実矧'])
e('arizane-hagi','蟻実矧ぎ','ありざねはぎ','arizane-hagi','dovetail tongue','Boards that must not part without glue.','The tongue is flared, so it can only slide in from the end.','Resists being pulled apart.','kd',['蟻ざねはぎ','蟻矧ぎ'],unsure='Only one source found, and it gives the name. The shape is taken from the name.')
e('dabo-hagi','太枘矧ぎ','だぼはぎ','dabo-hagi','dowelled edge joint','Table tops and case panels.','Short dowels stand in matching holes in both edges.','Keeps the boards in line and helps the glue.','r2 kd',['ダボはぎ','駄棒矧ぎ'])
e('chigiri-hagi','千切り矧ぎ','ちぎりはぎ','chigiri-hagi','butterfly keys','Wide boards, and cracks in single slabs.','Small keys, narrow in the middle, are let in across the line. In a slab they stop a crack from growing.','Resist opening. They are often left in view.','j.chigiri y.chigiri',['千切り','契り','蝶千切り'])

grp('end', '端嵌め・桟', 'hashibame, san', 'keeping boards flat')
e('honzane-hashibame','本実端嵌め','ほんざねはしばめ','honzane hashibame','grooved end board','Doors, table tops and shelves.','A tongue along the end of the board enters a groove in a crosswise piece.','Holds the board flat and covers its end grain. The board must still be free to shrink.','j.hashi isamu i.hashi',['端喰','端ばめ','hashibami'])
e('arigata-hashibame','蟻形端嵌め','ありがたはしばめ','arigata hashibame','dovetailed end board','Table tops.','The tongue is a dovetail, and the crosswise piece slides on from the side.','Cannot be pulled off the end. In soft wood it can loosen after years.','j.hashi isamu i.hashi',['蟻形実端嵌'])
e('tome-hashibame','留め端嵌め','とめはしばめ','tome hashibame','mitred end board','Fine table tops and lids.','As the grooved end board, but its ends are cut at 45 degrees, so no end grain shows at the edges.','On wide boards the mitres open as the wood moves. One maker sets the limit near 300 mm.','inf mishow.h j.hashi',['留形端嵌め','本核留め端嵌め'])
e('suitsuki-zan','吸付き桟','すいつきざん','suitsuki-zan','sliding dovetail batten','Under table tops and behind doors.','A batten with a dovetailed edge slides into a groove across the board. No glue is used.','Stops cupping and lets the board shrink across its width.','k.sui y.sui h.sui j.suitsuki',['蟻桟','吸い付き桟','suitsuki arizan'])

# ---------------------------------------------------------------- 組手
fam('kumite', '組手', 'kumite', 'corners of boxes')
grp('plain', '打付け・追入れ', 'uchitsuke, oiire', 'plain and housed')
e('uchitsuke-tsugi','打付け接ぎ','うちつけつぎ','uchitsuke-tsugi','butted corner','Simple boxes.','One board is set against the other and nailed.','Depends on the nails.','kd i.tsutsumi',['平打ち付けつぎ'])
e('tsutsumi-tsugi','包み接ぎ','つつみつぎ','tsutsumi-tsugi','rabbeted corner','Boxes and drawers.','One board is cut back by the thickness of the other, and wraps its end.','More surface than a plain butt, and less end grain shows.','i.tsutsumi kd',['包み打付け接ぎ'])
e('oire-tsugi','追入れ接ぎ','おいいれつぎ','oiire-tsugi','housed shelf','Shelves and dividers.','The end of one board enters a groove across the other, about a third of its thickness deep.','Carries the shelf well. Only glue resists a pull.','i.oire kd5 isamu3',['大入れ接ぎ','ōire-tsugi','おおいれつぎ'])
e('katadotsuki-oire','片胴付き追入れ接ぎ','かたどうつきおいいれつぎ','kata-dōtsuki oiire-tsugi','housed joint with one shoulder','Drawers and cabinets.','Half the thickness enters the groove. The other half makes a shoulder.','The shoulder keeps the boards square and hides the groove on one side.','isamu2 kd')
e('arigata-oire','蟻形追入れ接ぎ','ありがたおいいれつぎ','arigata oiire-tsugi','dovetailed housing','Shelves that hold the sides of a cabinet together.','The groove is wider at the bottom, and the shelf slides in from the front or back.','Resists a pull without glue.','kd5 i.oire isamu3',['蟻形大入れ接ぎ'],'片蟻 has the slope on one side only.')

grp('finger', '組接ぎ', 'kumi-tsugi', 'fingers')
e('sanmai-gumi','三枚組','さんまいぐみ','sanmai-gumi','three-part finger joint','Drawers.','The width is divided in three. Two fingers of one board take one of the other.','The fingers hold in one direction and the glue in the other.','kiko kiri r4',['三枚組接ぎ','三枚組手'])
e('gomai-gumi','五枚組','ごまいぐみ','gomai-gumi','five-part finger joint','The sides and tops of chests.','The width is divided in five.','More glue surface than three parts.','kiko kiri r4',['五枚組接ぎ','五枚組手'],'七枚組 has seven parts.')
e('kizami-gumi','刻み組','きざみぐみ','kizami-gumi','fine finger joint','Boxes.','Many equal fingers, each narrower than the board is thick.','A large glue surface makes it strong.','kiko kd9 i.arare',['石畳組','ishidatami-gumi','あられ組','arare-gumi','石垣つぎ'],unsure='Sources disagree. One uses あられ組 for fingers wider than the board is thick. Others use all the names for the same joint.')
e('naname-gumi','斜め組接ぎ','ななめくみつぎ','naname kumi-tsugi','slanted finger joint','Boxes and cabinets.','A finger joint with a dovetail slope on every finger.','The slopes make it hard to pull apart.','naname wood',model=False,why='The sources say the fingers slope, but not which way.')
e('mizu-gumi','水組','みずぐみ','mizu-gumi','twisted finger joint','Boxes, and as a show of skill.','The fingers slope whichever side you look from. The boards only go together along the diagonal of the corner, both at once.','Even without glue it does not open when pulled along either board.','h.kumi mishow.m teruo',['捻り組み接ぎ','捻じ組み','neji-gumi','水組み接ぎ'],'It is said to be named for the character 水, which the corner resembles.')

grp('arigumi', '蟻組', 'ari-gumi', 'box dovetails')
e('ari-gumi','蟻組接ぎ','ありくみつぎ','ari-kumi-tsugi','through dovetail','Boxes, chests and drawers.','Flared tails on one board fit between pins on the other. They close in one direction only.','Resists a pull even without glue.','h.ari kiri r4',['蟻組み','ari-gumi'])
e('tenbin-zashi','天秤差し','てんびんざし','tenbin-zashi','dovetail with fine pins','Fine boxes and drawers.','A dovetail whose pins come almost to a point. The shape recalls the cords of a carrying pole, tenbin. It is mostly cut by hand.','As the through dovetail.','h.ten inf',['天秤指し'])
e('tsutsumi-ari-gumi','包み蟻組接ぎ','つつみありくみつぎ','tsutsumi ari-kumi-tsugi','half-blind dovetail','Drawer fronts.','The tails stop about two thirds of the way through the front, so nothing shows from there.','Resists the pull on a drawer front.','i.tsari kiri',['包み蟻','tsutsumi arigumi'])
e('kakushi-ari-gumi','隠し蟻組接ぎ','かくしありくみつぎ','kakushi ari-kumi-tsugi','blind dovetail','Fine cabinet work.','Both boards keep a thin skin over the dovetails, so none show outside.','As strong as the smaller tails allow.','h.tome coord kd',['隠し蟻','kakushi arigumi'])
e('tomegata-kakushi-ari-gumi','留形隠し蟻組接ぎ','とめがたかくしありくみつぎ','tomegata kakushi ari-kumi-tsugi','blind mitred dovetail','The finest boxes and cabinets.','Outside there is only a mitre. Inside, dovetails hold it. The edges of the boards are mitred too.','Holds like a dovetail and looks like a plain mitre.','h.tome inf',['留形隠し蟻組み'])

# ---------------------------------------------------------------- 留め・框
fam('tome', '留め・框', 'tome, kamachi', 'mitres and frames')
grp('mitre', '留め接ぎ', 'tome-tsugi', 'mitres')
e('hira-dome','平留め接ぎ','ひらどめつぎ','hiradome-tsugi','plain mitre','Picture frames and trim.','Both ends are cut at 45 degrees and glued.','No end grain shows, but glue on end grain is weak, so the mitre is nearly always strengthened.','j.tome i.tome mm',['留め','半留め'])
e('hikikomi-dome','挽き込み留め接ぎ','ひきこみどめつぎ','hikikomi-dome-tsugi','mitre with a slip','Picture frames.','After gluing, a saw cut is made across the outer corner and a thin slip is glued in.','The slip crosses the mitre and gives long-grain glue surface.','i.tome mm',['かんざし','kanzashi'])
e('yatoizane-dome','雇い実留め接ぎ','やといざねどめつぎ','yatoizane-dome-tsugi','mitre with a loose tongue','Frames and box corners.','A loose tongue is slid into grooves in both mitred faces from the inner side.','Keeps the faces level and strengthens the glue.','kd7 i.tome r3',['雇い核留め接ぎ'])
e('chigiri-dome','千切り留め接ぎ','ちぎりどめつぎ','chigiri-dome-tsugi','mitre with a butterfly key','Frames and flat trim.','A butterfly key is let in across the mitre.','The key resists opening.','kd wood',['蟻形千切り留め接ぎ'])
e('tomegata-aikaki','留形相欠き','とめがたあいかき','tomegata aikaki','mitred half lap','Trim and light frames.','A mitre shows on the front. Behind it the pieces overlap by half their thickness.','The lap gives the glue a good surface.','j.tome kd',['大留','oodome','留め相欠き継ぎ'],unsure='大留 also names a different joint, a mitre with crossed loose tongues.')
e('tomegata-sanmai','留形三枚接ぎ','とめがたさんまいつぎ','tomegata sanmai-tsugi','mitred bridle joint','Door and mirror frames.','Both faces are mitred. Between them a tongue on one piece fills a slot in the other.','Two large glue faces make it far stronger than a plain mitre.','kd j.tome',['留三枚ほぞ'],unsure='JAANUS describes the kind whose tongue is hidden. The sources only name the open kind shown here.')
e('ari-dome','蟻留','ありどめ','aridome','mitred housed dovetail','The front rail of an alcove, and other flat timber.','A housed dovetail whose front corner and top edge are mitred, so that the groove does not show.','','j.aridome',model=False,why=NOFORM,unsure='Only one source found.')
e('hako-dome','箱留','はこどめ','hakodome','box mitre','Trim and furniture.','A mitred corner with a rabbeted tenon inside.','','j.tome',model=False,why=NOFORM,unsure='Only one source found.')
e('shachi-dome','車知留め','しゃちどめ','shachi-dome','mitre with shachi keys','Table frames.','Slanted channels cross the mitre, and shachi keys driven into them pull it closed along its whole length.','Draws tight without clamps.','yuh maca',model=False,why='The two makers cut the channels in different ways.')
e('sanpo-dome','三方留め','さんぽうどめ','sanpō-dome','three-way mitre','The corners of low tables and stands.','Two rails and a leg meet in one point with mitres on every face, so no end grain shows. Tongues and a tenon inside hold them.','Handsome, but little wood is left inside. The leg must not be pushed outwards.','yuh mishow.s',['三方留'],unsure='Makers arrange the inside differently. The tongue and tenon here are one simple way.')

grp('kamachi', '框組', 'kamachi-gumi', 'door frames')
e('sanmai-tsugi','三枚接ぎ','さんまいつぎ','sanmai-tsugi','bridle joint','Frames.','The thickness is divided in three. One piece keeps the middle and the other the two outsides.','Two wide glue faces. Easy to cut.','diyie kd',['三枚ほぞ','三枚継ぎ'])
e('men-goshi','面腰','めんごし','mengoshi','mitred moulding at a joint','Door and screen frames.','Where the rail meets the stile, only the moulded edge is mitred, so the moulding turns the corner without a break.','','furusu yuh.m',model=False,why='Its shape depends on the moulding, and the sources give none in detail.')
e('uma-nori','馬乗り','うまのり','umanori','coped moulding at a joint','Door frames made by machine.','The shoulder of the rail is cut to the reverse of the moulding and rides over it.','','yuh.j yuh.m',['蛇口','jaguchi'],model=False,why='Its shape depends on the moulding, and the sources give none in detail.')

# ---------------------------------------------------------------- 組子
fam('kumiko', '組子', 'kumiko', 'fine lattice')
grp('ji', '組手と地組', 'kumite, jigumi', 'crossings')
e('kumiko-aikaki','組子の相欠き','くみこのあいかき','kumiko no aikaki','lattice half laps','Paper screens and transoms.','Every strip is cut halfway through at each crossing. One set lies below and the other drops onto it.','Many small tight laps make a stiff panel.','iba tettyou',['合欠き','格子組'])
e('mitsu-kude','三つ組手','みつくで','mitsu-kude','three-way crossing','The base of patterns such as the hemp leaf.','Three strips cross in one point at 60 degrees. Each keeps a third of its depth: one at the bottom, one in the middle, one at the top.','Each strip is thin at the crossing until all three are in place.','iba takenaka shoku',['三ツ組手','三組手','mitsukude'])
e('yotsu-kude','四つ組手','よつくで','yotsu-kude','four-way crossing','The hardest of the usual screens.','Four strips cross in one point, and each keeps a quarter of its depth.','The thin parts chip and break easily.','iba',['四ツ組手'],model=False,why='The source gives the depths but not the angles or the order.',unsure='Only one source found.')
e('jigoku-gumi','地獄組','じごくぐみ','jigoku-gumi','woven lattice','Screens and doors.','The notches face up and down in turn, so the strips are woven like cloth. To do this the strips are bent while the last ones are passed through.','Both faces move alike, so it stays flat. It cannot be taken apart without harm.','tategu shira',['網代組','千鳥格子','捩子組'],model=False,why='It only goes together by bending the strips. A model of stiff pieces would be false.')
e('asa-no-ha','麻の葉','あさのは','asa-no-ha','hemp-leaf infill','Decorative screens.','Small pieces with ends planed to 30 degrees, called leaves, are fitted into the triangles of a three-way lattice.','The leaves brace the lattice. Rice glue holds them.','takenaka abe shoku',['葉組み'],model=False,why='Not modelled. The base lattice is shown at three-way crossing.')

# ---------------------------------------------------------------- 栓・楔
fam('lock', '栓・楔', 'sen, kusabi', 'what locks them')
grp('pins', '栓', 'sen', 'pins and keys')
e('komisen','込栓','こみせん','komisen','draw pin','Through a tenon and its mortise.','A square hardwood pin, usually oak or zelkova.','Works in shear, across its own grain.','j.sen a.komi',['込み栓','縫栓'],see='naga-hozo-komisen')
e('hanasen','鼻栓','はなせん','hanasen','nose pin','Through the end of a tenon that stands out behind a post.','Usually a flat pin that widens like a wedge, so it tightens as it is driven.','','y.hana a.hana',see='naga-hozo-hanasen')
e('daisen','大栓','だいせん','daisen','large pin','The two pins of the hooked scarf.','Driven through from the side at the quarter points of the joint.','','mono.t08 a.okkake',see='okkake-daisen-tsugi')
e('shachi-sen','車知栓','しゃちせん','shachisen','drawing key','Beside a rod or loose tenon.','A thin, long hardwood key driven at a slant across the joint line. As it goes in it pulls the two pieces together.','','j.shachi k.shachi kyonet',['車知','鯱','シャチ','shachi'],see='sao-shachi-tsugi')
grp('wedge', '楔・太枘', 'kusabi, dabo', 'wedges and dowels')
e('kusabi','楔','くさび','kusabi','wedge','Above ties in posts, and in the ends of tenons.','A tapered piece that presses harder the further it is driven.','','j.kusabi hori',['くさび'],see='toshi-nuki')
e('shino','篠','しの','shino','slip','Beside a dropped dovetail.','A thin slip of bamboo or hardwood pushed in from the side.','','s.engawa a.shino',see='shinosashi-ari')
e('dabo','太枘','だぼ','dabo','loose tenon or dowel','Between two faces that would slide.','A short hardwood piece, about 15 to 30 mm square in building work, set half in each timber.','','k.dabo y.dabo',['ダボ','駄棒'],see='daimochi-tsugi')

mdir = os.path.join(here, '../models'); models = {f[:-5] for f in os.listdir(mdir)}
ids = [x['id'] for x in E]; assert len(ids) == len(set(ids))
own = {x['model'] for x in E if x['model']}
assert own == models, (own - models, models - own)
out = dict(about='Japanese wood joints. Text written from the listed sources. The shapes were built from written descriptions and tested by script (see build/report.json); they were not checked against drawings. Sizes are ours where a source gives none.', families=T, joints=E)
json.dump(out, open(os.path.join(here, '../data.json'), 'w'), ensure_ascii=False, indent=1)
print(len(E), 'entries;', sum(1 for x in E if x['model'] and 'shownIn' not in x), 'own model;', sum('shownIn' in x for x in E), 'shown in another;', sum(not x['model'] for x in E), 'text only;', sum('uncertain' in x for x in E), 'uncertain;', sum(len(x['sources']) < 2 for x in E), 'single source')

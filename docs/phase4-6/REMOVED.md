# ローカル整理明細

[概要](README.md) ・ [容量](INVENTORY.md)

Git 管理外の確認済みファイルだけを個別に削除。記載は**過去の実績**。同名の新しい生成物には適用しない。A は検証コピーと重複、B は画像の選別。画像の再圧縮・変換、原本移動、履歴書き換えは行っていない。

| ID | 件 | B | 理由 |
|---|---:|---:|---|
| A1 | 3 | 84,725,004 | 移行と選択検証の ZIP。旧リポジトリの 7f235157・d777651 の beyond9、現リポジトリの d977869 と全エントリーを照合（旧版テキストは改行差を許容）。 |
| A2 | 4 | 3,968,264 | 移行時の照合画像。new とバイト一致した old のみ。差のある2組は保存。 |
| A3 | 266 | 5,422,424 | d977869 と全件一致した展開コピー。再作成は docs/phase4-1/DOTS_FIXES.md。 |
| A4 | 1,315 | 264,370,338 | 魔法の仮統合用 trial.py が作った複製。履歴に同じ内容が存在（改行差を含む）、watch.js は生成定義と照合。保存記録・集計・検査入力は対象外。 |
| B1 | 88 | 101,779,749 | ポップアップ設計途中の多重撮影。初期案・採用案と小画面の代表例を残した。 |
| B2 | 177 | 69,918,965 | 画面寸法別の反復検査。説明と戦闘の代表例を残した。viewport.py で再撮影できる。 |
| B3 | 146 | 51,586,310 | 通常速度検証の組み立て前のコマ。公開済みの連続図、計測、教室・決闘の例を保存。再生成は tools/story44.py。 |
| B4 | 33 | 10,380,268 | 複合表示テストの寸法別撮影。844・1366の例と合成図を保存。tools/combo44.py 参照。 |
| B5 | 51 | 25,079,023 | 環境物比較の作業用 JPEG。公開図版と教室・森・戦闘の例を保存。tools/compare41.py 参照。 |
| B6 | 8 | 3,472,224 | 採用版が docs/phase4-4/images にある比較出力。tools/compare44.py 参照。 |
| B7 | 16 | 17,400,899 | 衣装確認の反復撮影。村と到着時、会話・ポーズなどを残した。 |
| B8 | 17 | 8,441,320 | 初期 UI の寸法違い。PC・タッチの例を保持。tools/ui_check.py --shots で再生成。 |
| B9 | 8 | 14,914,687 | 中庭の時点違い。旧版・携帯画面・無人・同じ時点の2案を保存。 |
| B10 | 18 | 3,264,466 | 選択試験の連続画像と部分拡大。新旧の代表時点と検証書を保持。 |
| B11 | 2 | 270,592 | 変更前後がバイト一致した会話テストの片方。 |
| B12 | 7 | 2,364,992 | 採用済み図版と SHA-256 が一致する一時出力。 |
| 合計 | 2,159 | 667,359,525 | |

## パス一覧

ディレクトリ単位でファイル名を列挙。各行は直接の子だけを示す。対象は全件 ASCII、空白を含まないことを確認した。

### A1

- `.migration/` （2件）
  - `base.zip before.zip`
- `tmp/dots-pick/` （1件）
  - `base.zip`

### A2

- `.migration/` （4件）
  - `screen-1024-end-old.png screen-1024-k1-old.png screen-1024-title-old.png screen-1280-title-old.png`

### A3

- `tmp/dots-pick/base/css/` （3件）
  - `academy.css map.css style.css`
- `tmp/dots-pick/base/` （1件）
  - `index.html`
- `tmp/dots-pick/base/js/` （34件）
  - `audio.js battle.js beasts.js bestiary.js book.js cast.js chars.js core.js`
  - `cover.js fight.js fx.js gear.js interface.js inventory.js laws.js lexicon.js`
  - `magic.js main.js map-art.js map-campus.js map-country.js map-gorge.js objects.js pen.js`
  - `places.js plates.js play.js props.js react.js sides.js stage.js story.js`
  - `things.js ui.js`
- `tmp/dots-pick/base/js/scenes/` （5件）
  - `halls.js indoor.js kit.js lands.js outdoor.js`
- `tmp/dots-pick/base/lab/background-courtyard-phase3-1/` （8件）
  - `academy.js actors.js gallery.css gallery.js garden.js hud.js layers.js meter.js`
- `tmp/dots-pick/base/lab/background-interaction-phase3-2-1/` （9件）
  - `actors.js court.js gallery.css gallery.js hud.js impact.js library.js picking.js`
  - `rooms.js`
- `tmp/dots-pick/base/lab/background-interior-phase3-2/` （8件）
  - `actors.js classroom.js gallery.css gallery.js hud.js library.js props.js rooms.js`
- `tmp/dots-pick/base/lab/character-art-phase2-5/` （9件）
  - `bench.js cast.js desk.js exhibit.js pupils.js stage.js style.css teachers.js`
  - `town.js`
- `tmp/dots-pick/base/lab/character-art-phase2-7/` （8件）
  - `drawing.js family.js folio.js gallery.css gallery.js keepers.js school.js town.js`
- `tmp/dots-pick/base/lab/character-art-phase2/` （12件）
  - `actor.js arms.js before.js bench.js fin.js gallery.js lotta.js motion.js`
  - `nils.js scenes.js style.css uniform.js`
- `tmp/dots-pick/base/lab/character-art/` （8件）
  - `fin.js gallery.js lab.css lotta.js motion.js nils.js render.js scenes.js`
- `tmp/dots-pick/base/lab/character-motion-phase2-10/` （11件）
  - `armor.js artisans.js deer.js fish.js gallery.js heron.js lab.css motion.js`
  - `plays.js stage.js students.js`
- `tmp/dots-pick/base/lab/character-motion-phase2-11/` （12件）
  - `acting.js axel.js cow.js creatures.js elders.js family.js gallery.css gallery.js`
  - `plays.js register.js stage.js teachers.js`
- `tmp/dots-pick/base/lab/character-motion-phase2-11/tools/` （1件）
  - `inspect.js`
- `tmp/dots-pick/base/lab/creature-art-phase2-8/` （11件）
  - `animals.js atlas.css atlas.js catalog.js drawing.js gallery.js guardians.js libra.js`
  - `relics.js stage.js wild.js`
- `tmp/dots-pick/base/lab/exploration-ui-phase3-3/` （5件）
  - `design.css emblems.js gallery.js magic.js stage.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-d/art/` （9件）
  - `bank.js bush.js log.js matter.js stone.js study.js timber.js town.js`
  - `tree.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-d/gallery/` （6件）
  - `bench.js desk.js lab.css stage.js stuff.js view.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-e/art/` （14件）
  - `basket.js bowl.js broom.js candle.js dict.js dragon.js flowerbed.js globe.js`
  - `kite.js ladder.js lamp.js link.js stuff.js trunk.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-e/gallery/` （5件）
  - `bench.js desk.js lab.css stage.js view.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-f/art/` （9件）
  - `break.js catalog.js craft.js frost.js glow.js nature.js reach.js state.js`
  - `studio.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-f/gallery/` （5件）
  - `bench.js desk.js lab.css stage.js view.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-g/art/` （4件）
  - `join.js oldlamp.js pumpkin.js roofkite.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-g/gallery/` （3件）
  - `desk.js stage.js view.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-h/art/` （18件）
  - `box.js briar.js brush.js easel.js food.js glowshroom.js greenhouse.js keepsake.js`
  - `link.js oldtree.js plates.js quill.js relics.js scenery.js scroll.js tables.js`
  - `tools.js torch.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-h/gallery/` （4件）
  - `desk.js lab.css stage.js view.js`
- `tmp/dots-pick/base/lab/object-art-phase3-0-h/kit/` （1件）
  - `objects.js`
- `tmp/dots-pick/base/lab/object-art/art/` （7件）
  - `bush.js compose.js foliage.js log.js material.js stone.js tree.js`
- `tmp/dots-pick/base/lab/object-art/gallery/` （5件）
  - `bench.js desk.js style.css view.js world.js`
- `tmp/dots-pick/base/lab/object-render-bench/core/` （5件）
  - `hit.js layers.js meter.js scene.js source.js`
- `tmp/dots-pick/base/lab/object-render-bench/gallery/` （2件）
  - `desk.js style.css`
- `tmp/dots-pick/base/lab/object-render-bench/image/` （1件）
  - `manifest.js`
- `tmp/dots-pick/base/lab/visual-polish-phase4-2/art/` （16件）
  - `base.js bubble.js fireplace.js fluff.js forge.js fountain.js frost.js gorge.js`
  - `hooks.js nest.js pond.js puddle.js river.js shift.js slab.js windmill.js`
- `tmp/dots-pick/base/lab/visual-polish-phase4-2/gallery/` （5件）
  - `game.js guard.js lab.css swap.js view.js`
- `tmp/dots-pick/base/lab/visual-polish-phase4-2/kit/` （1件）
  - `vivid.js`
- `tmp/dots-pick/base/tools/` （1件）
  - `bot.js`

### A4

- `tmp/magic-lab/trial/css/` （3件）
  - `academy.css map.css style.css`
- `tmp/magic-lab/trial/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/js/` （35件）
  - `audio.js battle.js beasts.js bestiary.js book.js cast.js chars.js core.js`
  - `cover.js fight.js fx.js gear.js interface.js inventory.js laws.js lexicon.js`
  - `magic.js main.js map-art.js map-campus.js map-country.js map-gorge.js objects.js pen.js`
  - `places.js plates.js play.js props.js react.js sides.js stage.js story.js`
  - `things.js ui.js watch.js`
- `tmp/magic-lab/trial/js/scenes/` （5件）
  - `halls.js indoor.js kit.js lands.js outdoor.js`
- `tmp/magic-lab/trial/lab/background-courtyard-phase3-1/` （11件）
  - `academy.js academy.webp actors.js gallery.css gallery.js garden.js hud.js index.html`
  - `layers.js meter.js reference.png`
- `tmp/magic-lab/trial/lab/background-courtyard-phase3-1/docs/` （14件）
  - `background.webp before.webp crowd.webp dialogue.webp dusk.webp explore.webp luggage.webp magic.webp`
  - `mid.sha256 objects.webp perf.json reference.webp sizes.webp trio.webp`
- `tmp/magic-lab/trial/lab/background-courtyard-phase3-1/docs/spoilers/` （1件）
  - `story.webp`
- `tmp/magic-lab/trial/lab/background-courtyard-phase3-1/tools/` （4件）
  - `bench.py capture.py check.py export.py`
- `tmp/magic-lab/trial/lab/background-interaction-phase3-2-1/` （10件）
  - `actors.js court.js gallery.css gallery.js hud.js impact.js index.html library.js`
  - `picking.js rooms.js`
- `tmp/magic-lab/trial/lab/background-interaction-phase3-2-1/docs/` （8件）
  - `academy.webp library.webp order.webp perf.json selection.json selection.webp steam.webp window.webp`
- `tmp/magic-lab/trial/lab/background-interaction-phase3-2-1/tools/` （6件）
  - `bench.py capture.py check.py common.py look.py pages.py`
- `tmp/magic-lab/trial/lab/background-interior-phase3-2/` （9件）
  - `actors.js classroom.js gallery.css gallery.js hud.js index.html library.js props.js`
  - `rooms.js`
- `tmp/magic-lab/trial/lab/background-interior-phase3-2/docs/` （23件）
  - `academy.webp class-background.webp class-comparison.webp class-detail.webp class-dialogue.webp class-explore.webp class-magic.webp class-objects.webp`
  - `class-old.webp class-story.webp class-trio.webp improvements.webp library-background.webp library-comparison.webp library-detail.webp library-dialogue.webp`
  - `library-explore.webp library-magic.webp library-objects.webp library-old.webp library-story.webp library-trio.webp perf.json`
- `tmp/magic-lab/trial/lab/background-interior-phase3-2/tools/` （3件）
  - `bench.py capture.py check.py`
- `tmp/magic-lab/trial/lab/character-art-phase2-5/` （10件）
  - `bench.js cast.js desk.js exhibit.js index.html pupils.js stage.js style.css`
  - `teachers.js town.js`
- `tmp/magic-lab/trial/lab/character-art-phase2-5/docs/` （52件）
  - `adults.jpg axel-sheet.jpg axel.jpg brun-sheet.jpg brun.jpg class.jpg court-100.jpg court-105.jpg`
  - `court-110.jpg court-115.jpg court-120.jpg crowd.jpg desk.jpg duel.jpg faces.jpg fin-sheet.jpg`
  - `fin.jpg first-run.json flowers.jpg forest.jpg gestures.jpg gray.jpg lesson.jpg library.jpg`
  - `lineup.jpg lotta-sheet.jpg lotta.jpg mirea-sheet.jpg mirea.jpg morten-sheet.jpg morten.jpg nils-sheet.jpg`
  - `nils.jpg orve-sheet.jpg orve.jpg performance.json phone-talk.jpg phone.jpg silhouette.jpg spell.jpg`
  - `students.jpg talk-0.jpg talk-1.jpg talk-2.jpg talk-3.jpg talk-4.jpg talk-5.jpg talk-6.jpg`
  - `tera-sheet.jpg tera.jpg town.jpg water.jpg`
- `tmp/magic-lab/trial/lab/character-art-phase2-5/docs/phase26/` （42件）
  - `after-talk.json after1.json after2.json after3.json axel.jpg axel.webm before-talk.json before1.json`
  - `before2.json before3.json class.jpg court.jpg desk.jpg duel.jpg field-grid.jpg forest.jpg`
  - `friends.jpg lineup.jpg mirea-face.jpg mirea-full.jpg mirea-upper.jpg mirea.jpg mirea.webm morten.jpg`
  - `morten.webm pair-color.jpg pair-gray.jpg pair-shadow.jpg return-axel.jpg return-brun.jpg return-mirea.jpg return-morten.jpg`
  - `return-orve.jpg return-tera.jpg students.jpg talk-0.jpg talk-1.jpg talk-3.jpg talk-5.jpg tera-cast.jpg`
  - `tera.jpg tera.webm`
- `tmp/magic-lab/trial/lab/character-art-phase2-5/tools/` （5件）
  - `bench.py capture.py capture26.py check.py check26.py`
- `tmp/magic-lab/trial/lab/character-art-phase2-7/docs/` （76件）
  - `added.jpg all.jpg borg-face.jpg borg-full.jpg borg-old.jpg boys.jpg build.jpg chapter.jpg`
  - `elders.jpg faces.jpg faculty.jpg family.jpg future.jpg gallery.jpg girls.jpg gray.jpg`
  - `hanne-face.jpg hanne-full.jpg hanne-old.jpg hegel-face.jpg hegel-full.jpg hegel-old.jpg height.jpg inga-face.jpg`
  - `inga-full.jpg inga-old.jpg kids.jpg kin.jpg lamper-face.jpg lamper-full.jpg lamper-old.jpg mobile.jpg`
  - `mogo-face.jpg mogo-full.jpg mogo-old.jpg odile-face.jpg odile-full.jpg odile-old.jpg others.jpg petter-face.jpg`
  - `petter-full.jpg petter-old.jpg prior.jpg pupilA-face.jpg pupilA-full.jpg pupilA-old.jpg pupilB-face.jpg pupilB-full.jpg`
  - `pupilB-old.jpg pupilC-face.jpg pupilC-full.jpg pupilC-old.jpg silhouette.jpg stage-class.jpg stage-court.jpg stage-greenhouse.jpg`
  - `stage-hall.jpg stage-hill.jpg stage-library.jpg stage-town.jpg stage-village.jpg students.jpg talk-borg.jpg talk-hegel.jpg`
  - `talk-mogo.jpg talk-odile.jpg tilda-face.jpg tilda-full.jpg tilda-old.jpg town.jpg uncle-face.jpg uncle-full.jpg`
  - `uncle-old.jpg yorn-face.jpg yorn-full.jpg yorn-old.jpg`
- `tmp/magic-lab/trial/lab/character-art-phase2-7/docs/grip272/` （37件）
  - `added.jpg all.jpg baker.jpg chapter.jpg detail.png field100.jpg field115.jpg five.jpg`
  - `gear.png gray.jpg hanne-2x.png hanne-4x.png hanne-arm.png hanne-full.jpg hanne-hands.png hanne-off.jpg`
  - `hanne-tool.png kin.jpg lamper-2x.png lamper-4x.png lamper-arm.png lamper-full.jpg lamper-hands.png lamper-off.jpg`
  - `lamper-tool.png lineup.png no-label.jpg shadow.jpg smith.jpg uncle-2x.png uncle-4x.png uncle-arm.png`
  - `uncle-full.jpg uncle-hands.png uncle-off.jpg uncle-tool.png workers.jpg`
- `tmp/magic-lab/trial/lab/character-art-phase2-7/docs/refinement/` （32件）
  - `added.jpg all.jpg apron.png arms.png book.png borg-full.jpg borg-off.jpg borg-talk.jpg`
  - `chapter.jpg grip2.png grip4.png grips.png hammer.png left.jpg library.jpg mono.jpg`
  - `nils-full.jpg nils-off.jpg nils-talk.jpg open-view.jpg recommended.jpg right.jpg smith-talk.jpg support.png`
  - `targets.jpg tools.jpg town.jpg uncle-full.jpg uncle-off.jpg upper.jpg weapons.jpg workers.jpg`
- `tmp/magic-lab/trial/lab/character-art-phase2-7/` （9件）
  - `drawing.js family.js folio.js gallery.css gallery.js index.html keepers.js school.js`
  - `town.js`
- `tmp/magic-lab/trial/lab/character-art-phase2-7/tools/` （4件）
  - `capture.py check.py grip.py refinement.py`
- `tmp/magic-lab/trial/lab/character-art-phase2/` （14件）
  - `actor.js arms.js before.js bench.js fin.js gallery.js index.html lotta.js`
  - `motion.js nils.js reference.png scenes.js style.css uniform.js`
- `tmp/magic-lab/trial/lab/character-art-phase2/docs/` （26件）
  - `action.jpg aligned.jpg battle.jpg conversation.jpg dialog.jpg draft.jpg face-fin.jpg face-lotta.jpg`
  - `face-nils.jpg field-lod.jpg field.jpg gallery.jpg gear.jpg history.jpg iris.jpg magic.jpg`
  - `moods-fin.jpg moods-lotta.jpg moods-nils.jpg performance.json places.jpg quality.jpg reference.jpg scales.jpg`
  - `trio.jpg variants.jpg`
- `tmp/magic-lab/trial/lab/character-art-phase2/docs/pose21/` （49件）
  - `binding.jpg book-cast.jpg book-full.jpg book-gear.jpg book-poses.jpg book-ready.jpg book-watch.jpg current-1.jpg`
  - `current-2.jpg current-3.jpg current-4.jpg current-5.jpg current-6.jpg down-fin.jpg down-lotta.jpg down-nils.jpg`
  - `feet-fin.jpg feet-lotta.jpg feet-nils.jpg field-cast.jpg field-ready.jpg field-study.jpg field-watch.jpg grip.jpg`
  - `hammer-full.jpg hammer.jpg hip-ready.jpg loop-fin.jpg loop-lotta.jpg loop-nils.jpg matrix.jpg mirror-lotta.jpg`
  - `mirror-nils.jpg original-1.jpg original-2.jpg original-3.jpg original-4.jpg original-5.jpg original-6.jpg performance.json`
  - `release.jpg ui-001.jpg ui-002.jpg ui-003.jpg ui-004.jpg ui-005.jpg walk-field.jpg wrist-full.jpg`
  - `wrist.jpg`
- `tmp/magic-lab/trial/lab/character-art-phase2/tools/` （6件）
  - `bench.py capture.py check.py pose_bench.py pose_check.py pose_frames.py`
- `tmp/magic-lab/trial/lab/character-art/` （11件）
  - `crest.svg fin.js gallery.js index.html lab.css lotta.js motion.js nils.js`
  - `reference.png render.js scenes.js`
- `tmp/magic-lab/trial/lab/character-art/docs/` （21件）
  - `action.jpg conversation.jpg draft.jpg expression-fin.jpg expression-lotta.jpg expression-nils.jpg face-fin.jpg face-lotta.jpg`
  - `face-nils.jpg field-court.jpg field-forest.jpg gallery.jpg high.jpg live.json magic.jpg performance.json`
  - `phone.jpg reading.jpg reference.jpg small.jpg trio.jpg`
- `tmp/magic-lab/trial/lab/character-art/tools/` （5件）
  - `bench.py capture.py check.py live.py preview.html`
- `tmp/magic-lab/trial/lab/character-motion-phase2-10/` （12件）
  - `armor.js artisans.js deer.js fish.js gallery.js heron.js index.html lab.css`
  - `motion.js plays.js stage.js students.js`
- `tmp/magic-lab/trial/lab/character-motion-phase2-10/docs/` （33件）
  - `A-story.jpg A.jpg A.webp B-story.jpg B.jpg C-story.jpg C.jpg all.jpg`
  - `borg.jpg checks.json field.jpg fin.jpg gallery.jpg gear.jpg guides.jpg hegel.jpg`
  - `landscape.jpg landscape.json levels.jpg lotta.jpg magic.jpg nils.jpg performance.json pilot.json`
  - `seats.jpg shika.jpg shimi.jpg solo.webp states.jpg static.jpg trio.jpg uncle.jpg`
  - `yoroi.jpg`
- `tmp/magic-lab/trial/lab/character-motion-phase2-10/tools/` （3件）
  - `bench.py check.py pictures.py`
- `tmp/magic-lab/trial/lab/character-motion-phase2-11/` （13件）
  - `acting.js axel.js cow.js creatures.js elders.js family.js gallery.css gallery.js`
  - `index.html plays.js register.js stage.js teachers.js`
- `tmp/magic-lab/trial/lab/character-motion-phase2-11/docs/` （34件）
  - `faces-axel.webp faces-brun.webp faces-cow.webp faces-hokori.webp faces-mogo.webp faces-mokujin.webp faces-morten.webp faces-odile.webp`
  - `faces-tilda.webp faces-yorn.webp magic.webp motion-axel.webp motion-brun.webp motion-cow.webp motion-hokori.webp motion-mogo.webp`
  - `motion-mokujin.webp motion-morten.webp motion-odile.webp motion-tilda.webp motion-yorn.webp nine.webp perf.json revision-elbow.webp`
  - `revision-grip.webp revision.webp scan.json scene-A.webp scene-B.webp scene-C.webp scene-D.webp scene-E.webp`
  - `ten.webp timing.webp`
- `tmp/magic-lab/trial/lab/character-motion-phase2-11/tools/` （5件）
  - `bench.py capture.py check.py common.py inspect.js`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/` （12件）
  - `animals.js atlas.css atlas.js catalog.js drawing.js gallery.js guardians.js index.html`
  - `libra.js relics.js stage.js wild.js`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/docs/` （21件）
  - `all.jpg animal.jpg armor.jpg bench.json combat.jpg dig.jpg family.jpg foes.jpg`
  - `frogs.jpg gallery.jpg gentle.jpg giant.jpg gray.jpg kin.jpg mobile.jpg relic.jpg`
  - `shadow.jpg six.jpg states.jpg stone.jpg storm.jpg`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/docs/battle/` （8件）
  - `court.jpg forest.jpg gorge.jpg greenhouse.jpg hill.jpg library.jpg ruin1.jpg ruin2.jpg`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/docs/details/` （9件）
  - `cat-awake-paw.jpg dake-cap.jpg hino-tail.jpg kage-eye.jpg libra-eye.jpg libra-heart.jpg shika-eye.jpg shika-horn.jpg`
  - `yoroi-grip.jpg`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/docs/full/` （24件）
  - `birds.jpg cat.jpg chainbook.jpg cow.jpg dake.jpg door.jpg hino.jpg hokori.jpg`
  - `jarfrog.jpg kabu.jpg kaeru.jpg kage.jpg libra.jpg lion.jpg mogu.jpg mokujin.jpg`
  - `owl.jpg portrait.jpg scarecrow.jpg sheep.jpg shika.jpg shimi.jpg usagi.jpg yoroi.jpg`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/docs/old/` （25件）
  - `birds.jpg cat.jpg chainbook.jpg cow.jpg dake.jpg door.jpg hino.jpg hokori.jpg`
  - `jarfrog.jpg kabu.jpg kaeru.jpg kage.jpg libra.jpg lion.jpg mogu.jpg mokujin.jpg`
  - `owl.jpg portrait.jpg scarecrow.jpg sheep.jpg shika.jpg shimi.jpg stonecat.jpg usagi.jpg`
  - `yoroi.jpg`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/docs/stage/` （12件）
  - `class.jpg court.jpg forest.jpg gorge.jpg greenhouse.jpg hall.jpg hill.jpg library.jpg`
  - `ruin1.jpg ruin2.jpg town.jpg village.jpg`
- `tmp/magic-lab/trial/lab/creature-art-phase2-8/tools/` （3件）
  - `bench.py capture.py check.py`
- `tmp/magic-lab/trial/lab/exploration-ui-phase3-3/` （6件）
  - `design.css emblems.js gallery.js index.html magic.js stage.js`
- `tmp/magic-lab/trial/lab/exploration-ui-phase3-3/docs/` （14件）
  - `bench.json class-A.webp class-B.webp class-C.webp compose.webp craft.webp explore.webp library-B.webp`
  - `library.webp original.webp outcome.webp progress.webp scenarios.json targets.webp`
- `tmp/magic-lab/trial/lab/exploration-ui-phase3-3/tools/` （8件）
  - `bench.py capture.py check.py common.py grammar.cjs legacy.py pages.py preview.py`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/art/` （19件）
  - `air.js base.js bolt.js burst.js cold.js events.js fire.js form.js`
  - `life.js light.js matter.js plant.js skin.js small.js soot.js spell.js`
  - `stone.js water.js wear.js`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/docs/` （2件）
  - `bench.json seen.json`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/gallery/` （5件）
  - `app.js game.js guard.js lab.css pane.js`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/gallery/host/` （4件）
  - `fx.js magic.js plates.js stage.js`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/` （2件）
  - `index.html stage.html`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/kit/` （1件）
  - `magic.js`
- `tmp/magic-lab/trial/lab/magic-polish-phase4-3/tools/` （10件）
  - `bench.py bundle.py check.py host.py impacts.mjs lab.py page.py reach.mjs`
  - `sheet.py trial.py`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-d/art/` （9件）
  - `bank.js bush.js log.js matter.js stone.js study.js timber.js town.js`
  - `tree.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-d/docs/` （16件）
  - `bench.json goods.webp lamps.webp logs.webp magic.webp materials.webp nature.webp overview.webp`
  - `people.webp scale.webp scenes.webp structures.webp town.webp tree-45.webp trees.webp visibility.json`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-d/gallery/` （6件）
  - `bench.js desk.js lab.css stage.js stuff.js view.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-d/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-d/tools/` （5件）
  - `bench.py capture.py check.py lab.py see.py`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-e/art/` （14件）
  - `basket.js bowl.js broom.js candle.js dict.js dragon.js flowerbed.js globe.js`
  - `kite.js ladder.js lamp.js link.js stuff.js trunk.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-e/docs/` （17件）
  - `before.webp bench.json class.webp flight.webp kin.webp library.webp magic-class.webp magic-library.webp`
  - `magic-village.webp overview.webp people.webp scale.webp scenes.webp touch.webp versus-class.webp versus-library.webp`
  - `versus-village.webp`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-e/gallery/` （5件）
  - `bench.js desk.js lab.css stage.js view.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-e/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-e/tools/` （6件）
  - `bench.py capture.py check.py lab.py shot.py tables.py`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-f/art/` （9件）
  - `break.js catalog.js craft.js frost.js glow.js nature.js reach.js state.js`
  - `studio.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-f/docs/` （1件）
  - `bench.json`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-f/docs/images/` （26件）
  - `before-after.webp ice-all.webp ice-before-after.webp lamp-plans.webp light-front.webp light-hill.webp light-town.webp mix.webp`
  - `overview.webp reach-how.webp reach-shapes.webp rock-numbers.webp rock-steps.webp rock-stone.webp role.webp scale-145.webp`
  - `scale-motion.webp scale-steps.webp small-day.webp small-night.webp small-select.webp state-nature.webp state-school.webp state-small.webp`
  - `state-wood.webp thaw.webp`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-f/gallery/` （5件）
  - `bench.js desk.js lab.css stage.js view.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-f/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-f/tools/` （6件）
  - `bench.py capture.py check.py lab.py shot.py tables.py`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-g/art/` （4件）
  - `join.js oldlamp.js pumpkin.js roofkite.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-g/docs/` （1件）
  - `bench.json`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-g/docs/images/` （8件）
  - `before-after.webp overview.webp place.webp scale.webp small.webp state-oldlamp.webp state-pumpkin.webp state-roofkite.webp`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-g/gallery/` （3件）
  - `desk.js stage.js view.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-g/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-g/tools/` （5件）
  - `bench.py capture.py check.py lab.py shot.py`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/art/` （18件）
  - `box.js briar.js brush.js easel.js food.js glowshroom.js greenhouse.js keepsake.js`
  - `link.js oldtree.js plates.js quill.js relics.js scenery.js scroll.js tables.js`
  - `tools.js torch.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/docs/` （1件）
  - `bench.json`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/docs/images/` （19件）
  - `all.webp before-after.webp game.webp mix.webp night.webp overview.webp parts.webp place.webp`
  - `reach.webp scale-percent.webp scale.webp small.webp state-unit2.webp state-unit3.webp state-unit4.webp state-unit5.webp`
  - `state-unit6.webp state-unit7.webp variety.webp`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/gallery/` （4件）
  - `desk.js lab.css stage.js view.js`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/kit/` （2件）
  - `objects.js sample.html`
- `tmp/magic-lab/trial/lab/object-art-phase3-0-h/tools/` （9件）
  - `bench.py bundle.py capture.py check.py lab.py rehearse.py sheet.py shot.py`
  - `tables.py`
- `tmp/magic-lab/trial/lab/object-art/art/` （7件）
  - `bush.js compose.js foliage.js log.js material.js stone.js tree.js`
- `tmp/magic-lab/trial/lab/object-art/docs/` （33件）
  - `bench.json big-stone-and-rock.png compare-bush.png compare-log.png compare-rock.png compare-stone.png compare-tree.png forest-day.jpg`
  - `forest-dusk.jpg forest-night.jpg scale.png scene-court-old.jpg scene-court.jpg scene-forest-night.jpg scene-forest.jpg scene-gorge-old.jpg`
  - `scene-gorge.jpg scene-hill-dusk.jpg scene-hill.jpg see-answer.jpg see-gray.jpg see-question.jpg set-new.png set-old.png`
  - `state-bush.png state-log.png state-rock.png state-stone.png tree-fin.png trees-12-next.png trees-12.png trees-autumn.png`
  - `trees-ink.png`
- `tmp/magic-lab/trial/lab/object-art/gallery/` （5件）
  - `bench.js desk.js style.css view.js world.js`
- `tmp/magic-lab/trial/lab/object-art/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-art/tools/` （4件）
  - `bench.py capture.py check.py lab.py`
- `tmp/magic-lab/trial/lab/object-render-bench/core/` （5件）
  - `hit.js layers.js meter.js scene.js source.js`
- `tmp/magic-lab/trial/lab/object-render-bench/docs/data/` （18件）
  - `boot.json cache.json cpu4.json dpr2.json fit.json free.json grand.json grove.json`
  - `idle.json load.json magic.json make.json memory.json move.json nogpu.json objects.json`
  - `phone.json places.json`
- `tmp/magic-lab/trial/lab/object-render-bench/docs/` （19件）
  - `desk-cache.jpg desk-view.jpg dots-logs.jpg dots-trees.jpg fine-scene.jpg fine-shapes.jpg gorge-feet.jpg grand.jpg`
  - `magic.jpg night.jpg order.jpg pick.jpg pick.json quality.json ways-100.jpg ways-25.jpg`
  - `ways-400.jpg ways-diff.jpg ways-times.jpg`
- `tmp/magic-lab/trial/lab/object-render-bench/gallery/` （2件）
  - `desk.js style.css`
- `tmp/magic-lab/trial/lab/object-render-bench/image/` （101件）
  - `court-back-q90.webp court-back.webp court-front-q90.webp court-front.webp court-mid-q90.webp court-mid.webp field.webp forest-back-q90.webp`
  - `forest-back.webp forest-front-q90.webp forest-front.webp forest-mid-q90.webp forest-mid.webp gorge-back-q90.webp gorge-back.webp gorge-front-q90.webp`
  - `gorge-front.webp gorge-mid-q90.webp gorge-mid.webp grove-back-q90.webp grove-back.webp grove-canopy-q90.webp grove-canopy.webp grove-front-q90.webp`
  - `grove-front.webp grove-land-q90.webp grove-land.webp grove-sheet-q90.webp grove-sheet.webp grove-sky-q90.webp grove-sky.webp hill-back-q90.webp`
  - `hill-back.webp hill-front-q90.webp hill-front.webp hill-mid-q90.webp hill-mid.webp manifest.js quiz.webp things.webp`
  - `tree-105-0.webp tree-106-0.webp tree-21-80.webp tree-22-80.webp tree-23-80.webp tree-24-80.webp tree-25-80.webp tree-26-80.webp`
  - `tree-27-80.webp tree-28-80.webp tree-29-80.webp tree-30-80.webp tree-31-80.webp tree-32-80.webp tree-33-80.webp tree-34-80.webp`
  - `tree-35-62.webp tree-36-62.webp tree-37-62.webp tree-38-62.webp tree-39-62.webp tree-40-62.webp tree-41-62.webp tree-42-62.webp`
  - `tree-43-62.webp tree-44-62.webp tree-45-42.webp tree-46-42.webp tree-47-42.webp tree-48-42.webp tree-49-42.webp tree-50-42.webp`
  - `tree-51-42.webp tree-52-42.webp tree-53-42.webp tree-54-22.webp tree-55-22.webp tree-56-22.webp tree-57-22.webp tree-58-22.webp`
  - `tree-59-7.webp tree-60-7.webp tree-61-7.webp tree-62-7.webp tree-63-0.webp tree-63-22.webp tree-64-0.webp tree-64-22.webp`
  - `tree-65-0.webp tree-65-22.webp tree-66-0.webp tree-67-0.webp tree-68-0.webp tree-69-0.webp tree-70-0.webp tree-77-7.webp`
  - `tree-78-7.webp tree-79-7.webp tree-91-0.webp tree-92-0.webp tree-93-0.webp`
- `tmp/magic-lab/trial/lab/object-render-bench/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/object-render-bench/tools/` （8件）
  - `bench.py capture.py check.py dots.py export.py quality.py report.py room.py`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/art/` （16件）
  - `base.js bubble.js fireplace.js fluff.js forge.js fountain.js frost.js gorge.js`
  - `hooks.js nest.js pond.js puddle.js river.js shift.js slab.js windmill.js`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/docs/` （1件）
  - `bench.json`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/docs/images/` （8件）
  - `fig1.jpg fig2-ice.jpg fig2-valley.jpg films.jpg scenes.jpg states1.jpg states2.jpg states3.jpg`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/gallery/` （5件）
  - `game.js guard.js lab.css swap.js view.js`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/` （1件）
  - `index.html`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/kit/` （1件）
  - `vivid.js`
- `tmp/magic-lab/trial/lab/visual-polish-phase4-2/tools/` （9件）
  - `bench.py bundle.py check.py film.py lab.py rehearse.py sheet.py shot.py`
  - `ui.py`
- `tmp/magic-lab/trial/tools/` （49件）
  - `acting43.py bench.py blind_server.py bot.js calm_ways.cjs capture.py cast4.py chapter4.py`
  - `compare41.py fauna43.py film.py free.py items43.py lands4.py load.cjs lose.py`
  - `lumi.py map_check.py map_counts.py measure41.py montage.py motion_audit43.py objects41.py opening.py`
  - `people43.py perf.py pick_edge.py pick_scenes.py play.py remaining42.py route4.py rules_test.cjs`
  - `saves41.py scene.py script_check.cjs sheet.html sheet.py shot.py sim.cjs sound.py`
  - `talk.py tour.py ui_check.py vel_check.py view.py viewport.py visual42.py visual_inventory41.py`
  - `ways.py`

### B1

- `tmp/ui-card-review/` （88件）
  - `current-1024.png current-1914.png proposal-1024.png proposal-1914.png test-1024-axel.png test-1024-fountain.png test-1024-lion.png test-1024-lotta.png`
  - `test-1366-axel.png test-1366-fountain.png test-1366-lion.png test-1366-lotta.png test-1914-axel.png test-1914-fountain.png test-1914-lion.png test-1914-lotta.png`
  - `test-667-axel.png test-667-fountain.png test-667-lion.png test-667-lotta.png test-844-axel.png test-844-fountain.png test-844-lion.png test-844-lotta.png`
  - `test2-1024-bed2.png test2-1024-fountain.png test2-1024-lotta.png test2-1024-odile.png test2-1366-bed2.png test2-1366-fountain.png test2-1366-lotta.png test2-1366-odile.png`
  - `test2-1914-bed2.png test2-1914-fountain.png test2-1914-lotta.png test2-1914-odile.png test2-667-bed2.png test2-667-fountain.png test2-667-lotta.png test2-844-bed2.png`
  - `test2-844-fountain.png test2-844-lotta.png test2-844-odile.png uncleared-1366-borg.png uncleared-1366-fountain.png uncleared-1366-nils.png uncleared-1366-pot.png uncleared-1366-windmill.png`
  - `uncleared-1914-borg.png uncleared-1914-fountain.png uncleared-1914-nils.png uncleared-1914-pot.png uncleared-1914-windmill.png uncleared-844-borg.png uncleared-844-fountain.png uncleared-844-pot.png`
  - `uncleared-844-windmill.png v3-1280-borg.png v3-1280-fountain.png v3-1280-nils.png v3-1280-pot.png v3-1280-windmill.png v3-1366-borg.png v3-1366-nils.png`
  - `v3-1366-pot.png v3-1366-windmill.png v3-844-borg.png v3-844-pot.png v3-844-windmill.png v3-test-1024-bed2.png v3-test-1024-fountain.png v3-test-1024-lotta.png`
  - `v3-test-1024-odile.png v3-test-1366-bed2.png v3-test-1366-fountain.png v3-test-1366-lotta.png v3-test-1366-odile.png v3-test-1914-bed2.png v3-test-1914-fountain.png v3-test-1914-lotta.png`
  - `v3-test-1914-odile.png v3-test-667-bed2.png v3-test-667-fountain.png v3-test-667-lotta.png v3-test-844-bed2.png v3-test-844-fountain.png v3-test-844-lotta.png v3-test-844-odile.png`

### B2

- `tmp/card-qa/` （6件）
  - `end-detail.png end-popup.png free-detail.png free-popup.png live-1914-detail.png live-1914-popup.png`
- `tmp/card-qa/windows/1280x720/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/card-qa/windows/1366x768/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/card-qa/windows/1920x1080/` （13件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 05a-peek.jpg 05b-details.jpg 06-book.jpg`
  - `07-gear.jpg 08-map.jpg 09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/card-qa/windows/2560x1440/` （13件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 05a-peek.jpg 05b-details.jpg 06-book.jpg`
  - `07-gear.jpg 08-map.jpg 09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/card-qa/windows/390x844/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/card-qa/windows/844x390/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-all/1366x768/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-all/844x390/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-all/` （7件）
  - `battle1024.png battle1180.png battle1280.png battle1920.png battle390.png debug667.png debug844.png`
- `tmp/popup-final/1280x720/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-final/1366x768/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-final/1920x1080/` （14件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 05a-peek.jpg 05b-details.jpg 06-book.jpg`
  - `07-gear.jpg 08-map.jpg 09-battle.jpg 09a-battle-clue.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-final/2560x1440/` （14件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 05a-peek.jpg 05b-details.jpg 06-book.jpg`
  - `07-gear.jpg 08-map.jpg 09-battle.jpg 09a-battle-clue.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-final/390x844/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`
- `tmp/popup-final/844x390/` （11件）
  - `01-title.jpg 02-village.jpg 03-lesson.jpg 04-spell.jpg 05-all-words.jpg 06-book.jpg 07-gear.jpg 08-map.jpg`
  - `09-battle.jpg 10-dusk.jpg 11-window.jpg`

### B3

- `tmp/story44/after/` （68件）
  - `baker.png battle-0.webp battle-1.webp battle-2.webp battle-3.webp battle.png court-0.webp court-1.webp`
  - `court-2.webp court-3.webp court.png deer-0.webp deer-1.webp deer-2.webp deer-3.webp deer.png`
  - `drill-0.webp drill-1.webp drill-2.webp drill-3.webp drill.png ending-0.webp ending-1.webp ending-2.webp`
  - `ending-3.webp ending.png final-0.webp final-1.webp final-2.webp final-3.webp final.png forest-0.webp`
  - `forest-1.webp forest-2.webp forest-3.webp forest.png free-0.webp free-1.webp free-2.webp free-3.webp`
  - `free.png help-0.webp help-1.webp help-2.webp help-3.webp help.png kind-0.webp kind-1.webp`
  - `kind-2.webp kind-3.webp kind.png learn.png library-0.webp library-1.webp library-2.webp library-3.webp`
  - `library.png tower.png town-0.webp town-1.webp town-2.webp town-3.webp town.png village-0.webp`
  - `village-1.webp village-2.webp village-3.webp village.png`
- `tmp/story44/before/` （68件）
  - `baker.png battle-0.webp battle-1.webp battle-2.webp battle-3.webp battle.png court-0.webp court-1.webp`
  - `court-2.webp court-3.webp court.png deer-0.webp deer-1.webp deer-2.webp deer-3.webp deer.png`
  - `drill-0.webp drill-1.webp drill-2.webp drill-3.webp drill.png ending-0.webp ending-1.webp ending-2.webp`
  - `ending-3.webp ending.png final-0.webp final-1.webp final-2.webp final-3.webp final.png forest-0.webp`
  - `forest-1.webp forest-2.webp forest-3.webp forest.png free-0.webp free-1.webp free-2.webp free-3.webp`
  - `free.png help-0.webp help-1.webp help-2.webp help-3.webp help.png kind-0.webp kind-1.webp`
  - `kind-2.webp kind-3.webp kind.png learn.png library-0.webp library-1.webp library-2.webp library-3.webp`
  - `library.png tower.png town-0.webp town-1.webp town-2.webp town-3.webp town.png village-0.webp`
  - `village-1.webp village-2.webp village-3.webp village.png`
- `tmp/story44/proof/` （5件）
  - `court-0.webp court-1.webp court-2.webp court-3.webp court.png`
- `tmp/story44/provisional/` （5件）
  - `court-0.webp court-1.webp court-2.webp court-3.webp court.png`

### B4

- `tmp/combo44/` （33件）
  - `1024-aim.jpg 1024-hit.jpg 1024-next.jpg 1180-aim.jpg 1180-heal.jpg 1180-hit.jpg 1180-next.jpg 1280-aim.jpg`
  - `1280-heal.jpg 1280-hit.jpg 1280-next.jpg 1920-aim.jpg 1920-heal.jpg 1920-hit.jpg 1920-next.jpg 390-aim.jpg`
  - `390-heal.jpg 390-hit.jpg 390-next.jpg 568-aim.jpg 568-heal.jpg 568-hit.jpg 568-next.jpg 667-aim.jpg`
  - `667-heal.jpg 667-hit.jpg 667-next.jpg ko-trial.jpg trial-1024-aim.jpg trial-1024-next.jpg trial-844-aim.jpg trial-844-heal.jpg`
  - `trial-844-hit.jpg`

### B5

- `tmp/compare41/` （51件）
  - `new-1.jpg new-2.jpg new-3.jpg new-4.jpg new-burn.jpg new-court.jpg new-feast.jpg new-firm.jpg`
  - `new-gorge.jpg new-greenhouse.jpg new-growth.jpg new-hall.jpg new-hill.jpg new-ice.jpg new-library.jpg new-lift.jpg`
  - `new-lit.jpg new-lounge.jpg new-meal.jpg new-music.jpg new-pass.jpg new-puff.jpg new-rise.jpg new-ruin1.jpg`
  - `new-ruin2.jpg new-shade-gorge.jpg new-shade-greenhouse.jpg new-shade-hall.jpg new-shade-lounge.jpg new-t1.jpg new-t2.jpg new-t3.jpg`
  - `new-t4.jpg new-town.jpg new-village.jpg old-1.jpg old-2.jpg old-court.jpg old-feast.jpg old-gorge.jpg`
  - `old-greenhouse.jpg old-hall.jpg old-hill.jpg old-library.jpg old-lounge.jpg old-ruin1.jpg old-ruin2.jpg old-t1.jpg`
  - `old-t2.jpg old-town.jpg old-village.jpg`

### B6

- `tmp/compare44/` （8件）
  - `compare-battle.webp compare-crowd.webp compare-fates.webp compare-gear.webp compare-launch.webp compare-mix.webp compare-phone.webp compare-states.webp`

### B7

- `tmp/fin-clothes/after/` （5件）
  - `cloak-actor.png court-actor.png court.png free-actor.png free.png`
- `tmp/fin-clothes/before/` （5件）
  - `cloak-actor.png court-actor.png court.png free-actor.png free.png`
- `tmp/fin-clothes/play/` （3件）
  - `resume.png start.png v2.png`
- `tmp/fin-clothes/public-96c3434/` （3件）
  - `resume.png start.png v2.png`

### B8

- `tmp/ui4/` （17件）
  - `pc-1280.jpg pc-1366.jpg pc-1536.jpg pc-1920.jpg pc-cast.jpg pc-first.jpg pc-learn.jpg pc-map.jpg`
  - `pc-read.jpg pc-village.jpg touch-1024.jpg touch-1180.jpg touch-1366.jpg touch-390.jpg touch-844.jpg touch-cast.jpg`
  - `touch-map.jpg`

### B9

- `tmp/3-2-1court/` （8件）
  - `v1-1.png v1-11.png v1-5.png v1-8.png v2-1.png v2-11.png v2-5.png v2-8.png`

### B10

- `tmp/selection321/` （18件）
  - `flight11.9.jpg flight12.5.jpg flight16.jpg lib1-detail.jpg lib2-detail.jpg lib3-detail.jpg old-flight11.9.jpg old-flight12.5.jpg`
  - `old-flight16.jpg old-lib1-detail.jpg old-lib2-detail.jpg old-lib3-detail.jpg old-tea1-detail.jpg old-tea2-detail.jpg old-tea3-detail.jpg tea1-detail.jpg`
  - `tea2-detail.jpg tea3-detail.jpg`

### B11

- `tmp/dialogue-qa/before/` （2件）
  - `line.png narration.png`

### B12

- `tmp/combo44/` （1件）
  - `combo-act.webp`
- `tmp/fauna43/` （2件）
  - `fauna-attack.webp fauna-fly.webp`
- `tmp/items43/` （2件）
  - `items-fall.webp items.webp`
- `tmp/people43/` （2件）
  - `people-gesture.webp people-walk.webp`

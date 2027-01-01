// English descriptions are paired with the original IDs, page images and download URLs.
(() => {
 const copy = {
  playtime:["Playing Time & Squad Chat","Who needs minutes this weekend?","Ctrl + Shift + F4","BepInEx be.793+",
   ["Inbox reminders flag players who need more minutes.","Use fitness-based suggestions to rotate your squad.","Read the squad chat and private messages from unhappy players."],
   ["Squad group chat","Rotation settings","Playing time review","A player offers the manager a friendly bet","A scorer recalls the manager's advice","Team traditions that carry over to the next season"]],
  chore:["Training Assistant","New tactic? Set training and mentoring in one go.","Ctrl + Shift + F8","BepInEx be.788+ · Korean required",
   ["Assign roles and individual training to match your tactic.","Group two prospects with a veteran in the same position.","Automatically discard scouting recommendations below your chosen grade."],
   ["Individual training, kept in line with your tactic every day","Tactic board: who trains which role","Player details: asks first when training was changed in the game","Rules for new players, loan returns and tactic changes","First setup: see who will change before you turn it on","Mentoring groups (previous version)","Scouting filters: pauses for your check when the grade changes","Training progress","Workload after injury (previous version)"]],
  transfer:["Deadline Alerts","Find a bargain before the window shuts.","F8","Tested with BepInEx be.793",
   ["Track players listed for sale or loan in the five major leagues.","Compare price drops before deadline day and open a player’s profile directly."],
   ["Today's players","Full list","Alert cards"]],
  hotline:["Owner Hotline","Meet the owner’s demands and earn a say in negotiations.","Ctrl + Shift + ;","BepInEx be.791+ · Korean required",
   ["The owner sets targets for results and playing time.","Meeting them earns trust. Repeated failures can carry penalties.","Use the in-game phone to manage requests and turn the mod off."],
   ["Current demand and next step","Spending negotiation tokens","Special meeting with the owner","End-of-season meeting","Owner personality"],
   "This mod can move funds from the transfer budget to wages and dismiss the manager. Both options can be disabled. Read the setup instructions first."],
  recap:["Season Recap","How did this season stack up against the last?","Ctrl + F6 on the club screen","Includes loader setup on Windows",
   ["Relive the season in nine story pages, in your club’s colours, from results against the pre-season prediction to grades, your unluckiest match and progress over the seasons.","Save a season poster as a 4K image: three designs for a season with a trophy, two for one without.","Dig into twelve record pages, from all-competition totals, head-to-head results and home crowds to signings, finances and injuries, and search them by name.","Pick the moment for the cover, add your own note, copy the season as text or export to HTML with Ctrl + F11."],
   ["Story: trophies and final table","Story: the season match by match","Story: season MVP and top performers","Story: player grades and club awards","Story: a match to remember, with your own note","Story: the unluckiest match of the season","Story: loan returns and expiring contracts","Story: choose a season poster and save it in 4K","Season poster: title celebration","Season poster: club yearbook","Records: search by name","Records: totals for all competitions","Records: how the signings performed"]],
  advice:["Mute Staff Advice","Skip the advice. Keep the rest of your inbox.","Automatic","BepInEx be.788+ · Korean required",
   ["Mark staff advice as read when the date advances.","Hide advice from the inbox without deleting it. Removing the mod restores the messages."],
   ["Inbox after filtering"]],
  loan:["Loan Playing Time","Will he start there or warm the bench?","Ctrl + Shift + L","BepInEx be.788+ · Tested in Korean",
   ["Compare the player with potential teammates in the same position.","See whether a starting spot is likely, contested or at risk.","Check whether players already on loan are getting their promised minutes."],
   ["Starting chances and depth chart","Offer details","Club comparison with training facilities","Promised and actual minutes"]],
  complaint:["Player Requests","Rotate for the cup and ease injured players back in.","Ctrl + Shift + B","Windows · BepInEx be.788+",
   ["Adjust how missed cup matches affect playing time.","Set a grace period after injury or rest.","Extend the interval between contract requests. The effect is still being tested."],
   ["Preferences","Cup and contract settings","Test results"]],
  dof:["Director of Football","Hire the manager. Sign off on transfers. Run the club.","Ctrl + Shift + D","Paid In-Game Editor · BepInEx be.788+",
   ["Review appointments, contracts and club policy.","Approve recruitment requests, scouting reports and commercial deals.","Negotiate budgets with the board and appoint a caretaker if needed.","Build a career record season by season, and commit to a three-year plan the board reviews every year."],
   ["Your office on a home match night","Manager contract and trust","Manager shortlist","Recruitment request in your club colours","Match report","The board asks for a three-year plan","Dismissal notice"],
   "Requires the paid In-Game Editor. Its use is recorded in your save. Optional AI news may incur extra charges if additional usage is enabled on your Claude account."],
  pk:["PK Tuner","Adjust how often each penalty type is taken and scored.","Ctrl + P","Windows · BepInEx be.788+",
   ["Set power shots, corners, low corners, regular shots and chips separately for penalties and shootouts. Set chip frequency to zero to disable Panenkas.","Apply your settings to all clubs, your team, your opponents or both teams in your matches.","Changes apply from the next penalty. You can restore the game defaults at any time."],
   ["Penalty frequency and conversion settings"],"While Ctrl + P is assigned to PK Tuner, open FM Preferences from the game menu. You can change the shortcut in PK Tuner."],
  truth:["The Truth Room","A post-match talk can inspire a player or backfire.","Ctrl + B","Windows · BepInEx be.788+",
   ["After the match, press Ctrl + B, pick a player who took part and select 선수 부르기 (Call player). You can change the shortcut in 설정 (Settings).","Talk to one player per match and choose up to three remarks or actions in total. You can stop after one. His personality, match rating and your tone affect how he responds.","After the talk, ask for a written pledge about his next match. You get one alert on whether he kept it, and you can put a broken pledge in front of him the next time you call him in.","Connect a ChatGPT, Claude or Gemini account to have AI write the player's replies. Prepared lines are used without it."],
   ["Choosing a player, with how far he fell below his average","He opens with your last talk. One remark is enough","After two hits with the bat: a bandaged, broken helmet and one last remark to choose","A signed pledge for the next match","A strong backlash: morale drops from 18 to 8 and he refuses to sign","Settings for the shortcut, backlash and update alerts"],"Talk outcomes change morale, motivation and unhappiness and stay in your save. The bat scene is dark comedy in which the manager hits the player's helmet. AI replies use your own subscription's usage. The mod's interface is in Korean."],
  tabs:["Work Tabs","Keep players, tactics and training open in browser-style tabs.","Ctrl + Shift + Y","BepInEx be.788+",
   ["Middle-click or Ctrl + click a player, club or menu item to open it in a new tab. Alt + P opens the current screen in a new tab.","Shortcuts match your web browser. Ctrl + Tab switches tabs, Ctrl + W closes one and Ctrl + Shift + T brings it back.","Right-click a tab to pin a screen you use often. It stays put when you open other menus.","Tabs come back for each save after you restart the game. Ctrl + Shift + Y hides or shows the tab bar."],
   ["The squad, a player and tactics open in tabs","The tab sets window: save tabs you use together and open them at once","The in-game settings window: change shortcuts and options"],"This is a beta. Up to twelve tabs can be open and the tab bar hides during matches. Tested with the default, Grok and Nero skins. The skin and player faces in the pictures are not included. The mod's interface is in Korean."],
  cardtuner:["Card Tuner","Get fewer or more yellow and red cards.","Ctrl + Y","Windows · BepInEx be.788+",
   ["Set first yellows, straight reds and second yellows separately for the team you manage, from 0 to 200. 100 is the game default, 0 removes that card and 50 keeps about half. The foul still counts.","Above 100, fouls that would only earn a verbal warning can bring a card. From 151, ordinary fouls can bring a yellow too.","With straight reds at 176 or more, ordinary fouls can bring a red. At 200, several players can be sent off in one match.","Select the number on a card to type a value, or drag the slider. 게임대로 (Game default) returns it to 100."],
   ["Applied to your whole league, with all three settings at 199","Extended to other leagues and set to 0: the cards turn into dotted outlines","A match between two other teams with the whole league at 199: seven bookings and four red cards"],"This is a beta. Opponents' cards do not change. Choose your values before the match and keep them until you finish the replay. It works only on FM 27.2.1 and may switch off after a game update until a new version is out. The player faces in the pictures are not included. The mod's interface is in Korean."],
  turf:["Turf Tuner","Make the 3D match pitch look the way you want.","Ctrl + G","Windows · BepInEx be.788+",
   ["Pick from eight ready-made pitches, including real grass, broadcast look, dark checkerboard and an FM26 feel.","Work directly on the pitch in the window: drag the handle to change stripe width and turn the dial to change direction.","Adjust grass colour and texture, patches, worn areas, white lines, water and snow, and 3D blades.","Save looks you like under your own names, and hold a button to compare with the game's original pitch."],
   ["The settings window with a checkerboard turned 45 degrees","A pitch with a diagonal checkerboard","The broadcast look, one of the ready-made pitches"],"It cannot be used with other pitch patches such as DeepGreen; the Windows installer moves them aside. Game shortcuts pause while the window is open. Tested in light rain only; heavy rain and snow matches are untested. The skin and other buttons in the pictures are not included. The mod's interface is in Korean."]
 };
 // Never attach an old translation to a newer release.
 const releases={
  playtime:["v0.47.1-beta","Newgen face packs now appear in squad chat and playing time reviews.","Commented-out face pack entries are ignored."],
  chore:["v0.6.19-beta","Send feedback directly from the update card or mod window."],
  transfer:["v1.1.1","New feedback links in the update card and mod window.","Clicks no longer pass through the update card."],
  hotline:["v0.5.1-beta","Send feedback from the phone settings or update card.","Fixed overlapping controls on the phone."],
  recap:["v2.0.0","The story now has nine pages, starting with your finish against the pre-season prediction.","Save a season poster as a 4K image.","Replay the season match by match from the form page.","With two or more seasons saved, the progress page charts your club and players over time.","Search the records by player, opponent or competition.","From the next update on, a new version applies as soon as the game starts."],
  advice:["v0.1.4-beta","Filtering runs only on the home and inbox screens to reduce delays."],
  loan:["v0.8.0-beta","A clearer layout with larger text, colour-coded verdicts and one reason per line.","A new guide tab shows what each feature does and when to use it.","Loaned players now show what has changed since you last looked."],
  complaint:["v0.3.1-beta","New feedback links and a fix for clicks passing through the update card."],
  dof:["v1.10.0","New career record: your seasons and the players you signed.","Submit a three-year plan and have the board review it every year.","Fixed manager trust dropping when you had not changed the lineup.","Fixed inflated amounts when wages are shown per month or year."]
 };
 window.englishNotes=(m,d)=>{
  const [version,...notes]=releases[m.id]||[];
  return version===d.tag?notes:d.notesEn?.length?d.notesEn:["Open the release on GitHub for details."];
 };
 for(const m of MODS){
  const [name,tag,opens,needs,points,captions,caution]=copy[m.id]||[m.name,m.tag,m.opens,m.needs,m.points,[],m.caution];
  m.originalName=m.name;
  Object.assign(m,{name,tag,opens,needs,points,caution,line:tag});
  m.compat.lang=({"한국어만":"Korean required","상관없음":"Any","한국어에서 확인":"Tested in Korean"})[m.compat.lang]||m.compat.lang;
  m.shots.forEach((s,i)=>s.alt=name+" · "+(captions[i]||"Screenshot"));
 }
 MODS.forEach(m=>(m.also||[]).forEach(a=>a.why=MODS.find(x=>x.id===a.id)?.tag||""));
 window.COMPAT_WORD={ok:"Yes",wait:"Untested",no:"No"};
 fmt.date=iso=>new Date(iso).toLocaleDateString("en-GB",{year:"numeric",month:"short",day:"numeric"});
 fmt.num=n=>n.toLocaleString("en-GB");
 const dirs=["PromiseKeeper","FM27ChoreButler","FM27TransferAlert","Hotline","SeasonRecapKR","FM27StaffAdviceMute","FM27LoanFit","FM27PlaytimeRules","FM27DirectorOfFootball","FM27LessPanenka","FM27TruthRoom","FM27WorkTabs","FM27CardTuner","FM27TurfControl"];
 window.FAQ=[
  ["Do I need BepInEx first?","The Windows installer can set up BepInEx 6 IL2CPP if missing. On Mac, use the Mac setup guide."],
  ["Does PC Game Pass work?","Check the compatibility table. An Xbox repair or game update may remove the loader."],
  ["Which Macs can run mods?","Check the Mac column for your mod. Only Apple Silicon Macs with the Steam or Epic edition are covered."],
  ["Will my save change?","Back up important saves first. Some mods change game decisions, finances or contracts. Read the warnings on each mod."],
  ["When are updates applied?","Mods check GitHub at startup. A downloaded update may take effect on the next launch. See each mod’s README for preferences."],
  ["How do I uninstall a mod?",'For Owner Hotline, first set Vault = false if money is held, load the save and verify that funds have returned before saving. Close FM27. Move only the relevant folder out of BepInEx/plugins and outside the game directory. Keep your saves and configuration.<dl class="uninstall">'+Object.keys(copy).map((id,i)=>'<dt>'+copy[id][0]+'</dt><dd><code>'+dirs[i]+'</code></dd>').join("")+'</dl>For Season Recap, also move BepInEx/patchers/SeasonRecapKR outside the game directory. To restore, close FM27 and put the folders back.']
 ].map(([q,a])=>({q,a}));
})();

# BaonFit interview guide

## Open the prototype

The [Today dashboard](http://127.0.0.1:4173/) opens directly on the sample day. Use [Welcome](http://127.0.0.1:4173/#welcome) for a short introduction and optional setup. If the preview has stopped, run these commands on the Mac.

```sh
cd "/Users/jeralddd/Documents/ChatGPT/FITNESS TRACKING APP"
node server.mjs
```

The app needs no install or build step. If your Terminal does not have Node on its path, use `/Applications/ChatGPT.app/Contents/Resources/node server.mjs` in the same folder.

### Show it on a phone

Connect the Mac and phone to the same Wi-Fi. From the project folder, run the following in another Terminal window.

```sh
PORT=4174 node server.mjs --lan
```

Open the printed **Same Wi-Fi phone preview** address in the phone’s browser. Choose the Mac’s Wi-Fi address if it lists multiple interfaces. Keep that Terminal window open during the interview. Local-network or firewall settings must allow the connection. Press Control-C to stop sharing when finished. Each browser keeps its own demo state.

## Give the participant a task

Start with their last after-class meal. Ask what they spent, how they chose the stall, and whether they recorded what they ate. For current fitness-app users, ask which tool they used. For non-users, ask what has kept them from using a tracker.

> You have just left UST Dapitan gate at 5 PM. You have ₱100 for a whole meal, want at least 20 g of protein, and can walk ten minutes before your 5:45 workout. Choose what you would buy and show how you would record it after eating.

Let the participant drive. Record the time, their choice, what they understood about the protein estimate, and where they needed help.

| Checkpoint | What the moderator can verify |
| --- | --- |
| Read Today | The starting diary shows 1,111 kcal, 48 g protein, ₱150 spent and ₱100 left. |
| Find a meal | Open Discover. Set a ₱100 cap, 20 g minimum and Build muscle. Under More filters choose a 10-minute maximum walk. Sort by lowest price. |
| Compare | The ₱95 adobo plate and ₱100 tuna bowl qualify at the **lower** end of their estimated protein ranges. Inspect ingredients, serving cutoff, and the estimate source on the meal sheet. |
| Try a constraint | Move the cap to ₱80. No qualifying meal remains. Ask what the participant would do in real life, then return to ₱100. |
| Plan or log | Plan a stop saves the portion alongside the workout. After eating, use Log meal. One adobo serving raises the diary to 1,571 kcal, 72 g protein and ₱245 spent. Today shows ₱5 left. |
| Correct an entry | Tap the adobo entry in Nutrition. Change the quantity or remove it, then revisit Today. Undo is available after an edit or removal. |

Ask which part helped them choose, what would need to improve, and whether they would still go to their usual stall. For another participant, open the avatar and select **Reset interview demo → Reset demo**.

## Presentation material and evidence

Eight PNGs in the `screenshots` folder show Welcome, Today, Fuel Optimizer, meal details, the updated diary, Train, Plan and Progress. Each comes from the running app at a 390 × 844 CSS-pixel viewport, captured at 2× resolution.

The study and concept brief supply the scenario. The adobo and tuna examples use the brief’s walk-in prices, serving windows and protein ranges. All stall listings, walks, prices and historical activity in this demo are illustrative. Generated dish photos do not depict a merchant’s actual serving. The diary uses representative macro estimates and an energy calculation of 4 kcal per gram of protein or carbohydrate and 9 per gram of fat. Unknown micronutrients remain unavailable. Only the sample tuna recipe has a sodium range. Past days are fixed examples. Changes to the current demo day are stored locally.

This material supports interviews. Participant responses, observations and photos must come from the actual sessions.

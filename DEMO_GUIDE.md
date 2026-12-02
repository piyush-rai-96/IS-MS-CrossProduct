# Iris Markdown Loop · Demo Guide

A 10-minute walkthrough of the daily markdown loop: **InventorySmart (Iris) finds the risk → you decide what to release → stock moves and sell-through is recomputed → MarkSmart reviews → the markdown owner approves → strategies are updated.**

## Run it

```bash
cd "MS X IS Demo"
npm run dev        # opens on http://localhost:5174
```

Use a desktop-width window (1280px or wider). All figures are illustrative sample data.

## The Demo guide (built in)

- A small amber **Demo guide** pill sits in the top bar, next to Reset, with a progress ring. Click it to drop down the 13 steps and see where you are. It closes when you click elsewhere, and it never covers the screen.
- The **next click is highlighted** with an amber pulsing ring and a small see-through label ("Step 4 of 13"). Neither blocks clicks. A dashed grey ring means the click is optional.
- Turn the highlights off with the **Highlights** switch in the panel (for a clean screen share).
- The **Reset** button on the top bar starts the whole demo again.

## The click path (what to click, what to say)

| # | You click | What happens | What to say |
|---|-----------|--------------|-------------|
| 1 | **Review & Decide** on the Iris Home alert | Iris opens a chat and shows a short "reviewing" loader | "Iris found 12 style-colors going on markdown in the next 4 to 6 weeks and prepared plans overnight." |
| 2 | **Open Details & Release Plans** on the report card | The decision workspace slides in beside the chat | "Everything is shown before and after. Nothing moves until I decide." |
| 3 | Pick a preset (optional), or **Solo** on one group | The selection card, summary and chat all update together | "I can release all three groups, only two, or just one. Held groups stay in the queue until the 6 PM cutoff." |
| 4 | **Finalize Selection** (confirm if something is held) | A finalization summary posts in chat | "A split view shows what goes out now and what is held." |
| 5 | Watch the release screen (or **Skip ahead**) | Stock commits, then average sell-through is recomputed live | "Iris re-runs sell-through on the final positions, store by store, using the same forecast MarkSmart trusts." |
| 6 | Read the finalization report | Report card appears in chat. Download the CSV (style-color level) or the store-level export | "Screens show average sell-through by style-color. Store-level detail is in the export." |
| 7 | **Send alert to MarkSmart** | Delivery runs: packaged, sent, delivered, acknowledged | "One alert per style-color, with the new sell-through and a recommendation." |
| 8 | **Open in MarkSmart** | App switch. MarkSmart opens with the alert below the greeting | "This is a separate application, with its own rules." |
| 9 | **Review & Decide**, then open the review canvas | MarkSmart checks every style-color against its rules | "MarkSmart disagrees with Iris on two: Coastal is kept, Summit is cancelled. The rules decide." |
| 10 | Select all (or some), then **Send for owner approval** | Only selected style-colors go forward | "I can send everything or only the ones I trust." |
| 11 | **Approve all** as the owner (or approve one by one) | Status pills update | "Pending and rejected items keep their current strategy." |
| 12 | **Review affected strategies**, choose an action per strategy, then **Publish** | Old v3 strategies are discarded and new v4 ones created, or updated in place, or kept | "Discard and recreate keeps a clean audit trail." |
| 13 | **Return to Iris** | Back to Iris with the new strategy versions | "Tomorrow's run reads strategy v4." |

## Numbers to remember

| Item | Value |
|---|---|
| Style-colors going on markdown | 12 (11 get a plan or transfer, 1 stays on standard: Slate Merino Polo) |
| Total net margin lift | **+$38.4K** |
| Average sell-through (before markdown) | **54.0% → 61.0%** (+7.0 pts) |
| Existing-store plans | +$11.4K · 4 style-colors |
| Store-extension plans | +$22.0K · 5 style-colors · 6 new stores (+$18.4K using existing stores only) |
| Store transfers | +$5.0K · 10 transfers · 4 style-colors · 360 units |
| Units | 4,500 allocation + 360 transfer = 4,860 |
| Capacity warnings | Alpine (+12 units, Store 0213) and Atlas (+18 units, Store 0087) |
| Urgent 14 Dec styles | Atlas, Harbor, Ridge (about 41% of the gain) |

## Good variations to show

- **Partial release.** At step 3 choose "Plans now, transfers later" (or press Solo). At finalize, the manifest shows *Executing now* and *Deferred*. After MarkSmart, the Iris Home card reads **Partially Released** and offers **Review remaining**, which starts a second pass with the first groups locked.
- **Hold Alpine.** Use "Finalize only the three clean plans…" from the chat list to show the lowest-risk start (+$8.7K).
- **Send only some to the owner.** In MarkSmart choose "Only where MarkSmart agrees with Iris". Style-colors not sent stay on v3 and show **Not sent** on the final screen.
- **Update in place vs discard.** On the affected-strategies screen, switch a row to *Update in place* or *Keep v3*, then publish and compare the result card.
- **Resize.** Drag the divider between chat and workspace, or use the Chat wider / Balanced / Report wider buttons. **Close** hides the workspace without losing the conversation.

## Logic the demo follows

1. Nothing is released, sent or published until you confirm.
2. Held items stay in the queue until the 6 PM cutoff and can be finalized in a second pass.
3. The alert to MarkSmart is unlocked only after the sell-through recompute and the report are done.
4. MarkSmart applies its own rules. Iris's recommendation is advisory.
5. Only style-colors the owner approves are published. Everything else stays on strategy v3.
6. Every number on screen comes from the same sample data, so chat, cards, workspace and tracker agree.

## If something looks off

- **Blank page or stale state:** click **Reset** on the top bar.
- **Highlights are in the way:** switch **Highlights** off in the Demo guide.
- **Narrow window:** the layout stacks below 980px. Widen the window for the full side-by-side view.
- **CSV downloads:** use a browser that allows downloads for localhost.

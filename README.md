# Church history tree

An interactive tree of church history, from Pentecost to today: churches and movements, the people who shaped them, why each branch began, and the events around them.

`index.html` is the finished page and `p/` holds its pictures. Together they are the whole website; nothing else is needed to run it.

## Changing the content

Edit the text files, not `data.js` or `index.html`, which are made from them.

| File | What it holds |
| --- | --- |
| `churches.txt`, `people.txt` | One row for each church, movement or person |
| `events.txt` | Dated events on each line |
| `reasons.txt` | Why each line branched off |
| `mentors.txt` | Who shaped a person, with the source, including mentors who have no line on the tree |
| `history.txt` | Church and world events drawn across the tree |
| `marks.txt`, `traditions.txt`, `members.txt` | Answers for the four belief yardsticks, with sources |
| `conduct.txt` | Harm found by a court or inquiry, or in a group's own record, with sources |
| `sizes.txt` | Why a church is included, and its size |
| `reach.txt`, `impact.txt` | How far a church reached, and what a person did or built |
| `leaders.txt` | Key figures at each church's start, and who leads it now |
| `today.txt` | Birth year and start year for today's leaders, shown on their short cards |
| `revivals.txt` | Leaders, focus, events, impact and verse for each revival move |
| `places.txt`, `gazetteer.txt` | Places on the world map |
| `unsure.txt` | Links and dates that are not confirmed |
| `unsure-people.txt` | Founders whose first or last year of work is not known |
| `lite.txt` | The names shown in the small test version |
| `before-map-version/data.js` | The first 71 churches, which the build still reads |

`tree.js` draws the tree and `build/page.html` is the page around it. To rebuild with [Node.js](https://nodejs.org):

```
node build/build.js full
node build/pack.js
```

## Pictures

The pictures come from Wikimedia Commons. Each card on the page credits the author and licence of its picture.

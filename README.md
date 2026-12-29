# Church history tree

An interactive tree of church history, from Pentecost to today: churches and movements, the people who shaped them, why each branch began, and the events around them.

`index.html` is the finished page and `p/` holds its pictures. Together they are the whole website; nothing else is needed to run it. `share.jpg` is the picture shown when the site's address is shared.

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
| `follows.txt`, `own.txt` | Churches that take another church's answers, and founders or leaders who do not take their church's |
| `conduct.txt` | Harm found by a court or inquiry, or in a group's own record, with sources |
| `sizes.txt` | Why a church is included, and its size |
| `reach.txt`, `impact.txt` | How far a church reached, and what a person did or built |
| `leaders.txt` | Key figures at each church's start, and who leads it now |
| `today.txt` | Birth year and start year for today's leaders, shown on their short cards |
| `revivals.txt` | Leaders, focus, events, impact and verse for each revival move |
| `places.txt`, `gazetteer.txt` | Places on the world map |
| `unsure.txt` | Links and dates that are not confirmed |
| `unsure-people.txt` | Founders whose first or last year of work is not known |
| `leaders.txt`, `today.txt` | Founders and today's leaders of each church |
| `mentors.txt` | Who shaped each person, with sources |
| `revivals.txt` | The cards of the revival moves |
| `reach.txt`, `impact.txt` | How far a church or person reached |
| `stories.txt` | A longer paragraph for a church card |
| `journeys.txt` | The guided journeys, one stop a row |
| `lite.txt` | The names shown in the small test version |
| `before-map-version/data.js` | The first 71 churches, which the build still reads |

`tree.js` draws the tree and `build/page.html` is the page around it. To rebuild with [Node.js](https://nodejs.org):

```
node build/build.js full
node build/pack.js
```

## Links

The address names what is open, so it can be shared: a tab (`#people`), a card (`#people/luthm`, `#churches/meth`) or a stop on a journey (`#journey/azusa/3`). The `Copy link` button on each card gives its address.

## Pictures

The pictures come from Wikimedia Commons. Each card on the page credits the author and licence of its picture.

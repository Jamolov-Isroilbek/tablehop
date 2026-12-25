# Tables

How tables are created, listed and deleted. No database: **a table is a LiveKit room.**

## The flow

```
Start a table:  browser ──POST /api/tables {game, host}──▶ server creates a LiveKit room
                         ◀── {id, hostKey} ────────────── (game + host saved in the room's metadata)
                then the browser sits down (joins voice) like at any table

List:           every 5 s  browser ──GET /api/tables──▶ server asks LiveKit for all rooms
                                   ◀── tables ────────── + the names of who is in each

Delete:         browser ──DELETE /api/tables?id=…&key=hostKey──▶ server checks the key,
                                                                 deletes the room (everyone leaves)
```

- **Metadata** = a small text note stored on a LiveKit room. We store `{"game":"Skribbl","host":"Guest 12"}`.
- **Pasted game link:** stored too, as `link`. Only `https://` links, up to 300 characters. The table is then named
  after the link's domain (`https://www.skribbl.io/?x` → **skribbl.io**); the server works that name out itself.
  Before public launch: allow only known game sites, so strangers can't post scam links.
- **Empty tables disappear by themselves:** LiveKit closes a room 20 s after the last
  person leaves, or 60 s after it was created if nobody ever sat down.
- **Max 6 seats:** set on the room, so LiveKit itself refuses a 7th person.
- **Max 30 tables** at once, a simple safety limit until the usage cap (#13).

## Who may delete a table: the host key

There are no accounts, so how does the server know you started a table?
When you start one, the server gives you a **host key**: a signature of the
table id made with our secret (HMAC). Only the server can make it; only you got it.
Deleting needs the key. Nothing is stored anywhere.

Limit: the key lives only in the open page. After a reload you can't delete
your table any more (it still closes by itself once empty). Related: bug #20.

## Files

| File | Role |
| --- | --- |
| `api/tables.ts` | Server: `GET` list, `POST` start, `DELETE` delete. |
| `src/tables/useTables.ts` | Browser: keeps the list fresh (every 5 s, paused while the tab is hidden), `create`, `remove`. |
| `src/pages/HomePage.vue` | Uses both: start → sit down, delete, and "my table is gone → I'm not seated any more". |

## Known limits (for now)

- The list can be up to 5 s old. Your own table is always live (taken from voice).
- Each refresh asks LiveKit once for the rooms, plus once per non-empty table for names. Fine for a few tables.
- Anyone could call `/api/tables` to create tables (max 30). Moderation and caps come later (#11, #13).

# مقهاي (Cafes)

This repo is the مقهاي app only. The Supabase project it uses is shared with a second, separate app, Jack (repo `life`). The two must never affect each other.

- مقهاي owns: schemas `public` and `private`, edge functions `users` and `notify`, cron job `daily-backups`.
- Jack owns: schema `jack`, role `jack_app`, edge function `jack-push`, cron job `jack-reminders`. Do not read, change or delete these from here.
- Both apps are served from the same origin (`assirimeshal-dev.github.io`), so browser storage is shared. Use only the `mc-` prefix for caches and localStorage keys, and never clear or list-and-delete anything without that prefix.
- In `sw.js`, only touch windows whose URL is inside this app's scope.

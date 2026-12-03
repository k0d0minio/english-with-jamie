# Findings lesson-conversations-on-screen

- The app cannot embed video. Each clip slide has a YouTube link and an `@video: <id>` line
  (the parser keeps unknown `@` keys and ignores them). A `video` layout that reads
  `meta.video` and shows a youtube-nocookie iframe can embed all six with no change to the
  lesson file. That is a new behaviour: it needs its own ticket (`new`).
- The art library has no TV or film drawing. A `screen` drawing would suit this lesson.
- A link in a slide opens YouTube in the same tab and takes the student out of the live
  lesson. Until the video layout exists, the teacher plays the clip with screen share.

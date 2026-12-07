# Database design

MongoDB is the only persistence layer. Mongoose schemas use timestamps and references between users, student profiles, companies, jobs and applications.

Core collections: `users`, `students`, `companies`, `jobs`, `applications`, `resumes`, `atsreports`, `aptitudetests`, `testresults`, `interviews`, `interviewfeedbacks`, `placements` and `notifications`.

The user email is unique; a student can apply to a job once (unique compound index on student and job). Student-specific resume and interview records are owner-scoped. Resume document bytes are not embedded in MongoDB.

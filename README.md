# Architecture & Reactivity Choice: RxJS
-----------------------------------------------
- I chose RxJS for this project instead of Angular Signals because the app has several asynchronous flows, especially movie searching and API requests.

- I use RxJS operators such as debounceTime, distinctUntilChanged, and switchMap to handle search input and avoid unnecessary API calls. I also use BehaviorSubject in the facades to manage application state such as loading, errors, and movie data.

- I kept the project fully based on RxJS and use the async pipe in templates to keep the reactive flow consistent.

# Environment Setup
-----------------------------------------------
- Before running the application, create **environment.ts** from **environment.example.ts**.

- Then update environment.ts with API key/configuration.
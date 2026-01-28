# Bug Fixes

## BUG_01
- Location : [`auth.js`](./starter-code/backend/routes/auth.js), Line Number : 29
- What was wrong : No await in the `bcrypt.compare` function.
- Fix : Add await before `bcrypt.compare` function.
- Why my fix is correct : `bcrypt.compare` is an async function, so we need to use await to wait for it to finish.

## BUG_02
- Location : [`CheckIn.jsx`](./starter-code/frontend/src/pages/CheckIn.jsx), Line Number : 58
    - What was wrong : No e.preventDefault() in the form submission.
    - Fix : Add e.preventDefault() before the form submission.
    - Why my fix is correct : e.preventDefault() is used to prevent the default behavior of the form submission.
- Location : [`checkin.js`](./starter-code/backend/routes/checkin.js), Line Number : 46
    - What was wrong : Double quotes were used to define the string 'checked_in'.
    - Fix : Use single quotes to define the string 'checked_in'.
    - Why my fix is correct : Double quotes were used to define the string 'checked_in', which is not allowed in SQL.
- Location : [`checkin.js`](./starter-code/backend/routes/checkin.js), Line Number : 93
    - What was wrong : Double quotes were used to define the string 'checked_out' and the `NOW()` function was used instead of `CURRENT_TIMESTAMP`.
    - Fix : Use single quotes to define the string 'checked_out' and used `CURRENT_TIMESTAMP` instead of `NOW()`.
    - Why my fix is correct : Double quotes were used to define the string 'checked_out', which is not allowed in SQL and `NOW()` function is not supported in SQLite.

## BUG_03
- Location : [`dashboard.js`](./starter-code/backend/routes/dashboard.js), Line Number : 78
- What was wrong : The `NOW()` function was used instead of `CURRENT_TIMESTAMP`.
- Fix : Use `CURRENT_TIMESTAMP` instead of `NOW()`.
- Why my fix is correct : `NOW()` function is not supported in SQLite.

## BUG_04
- Location : [`History.jsx`](./starter-code/frontend/src/pages/History.jsx), Line Number : 6
- What was wrong : The `checkins` state was initialized as `null` and later on `.reduce()` function was used on it so it throws an error as null is not iterable.
- Fix : Initialize `checkins` state as an empty array `useState([])`.
- Why my fix is correct : `checkins` state should be initialized as an empty array to avoid null checks and to avoid errors when using `.reduce()` function.

## BUG_05
- Location : [`checkin.js`](./starter-code/backend/routes/checkin.js), Line Number : 31
- What was wrong : It was sending a status code 200 when `client_id` was not validated.
- Fix : Changed the status code to 400.
- Why my fix is correct : The status code used for not validated user should be 400 and it was 200 in the code.

## BUG_06
- Location : [`checkin.js`](./starter-code/backend/routes/checkin.js), Line Number : 61
- What was wrong : The name of columns latitude and longitude were written as lat and lng.
- Fix : Use 'latitude' and 'longitude' instead of 'lat' and 'lng'.
- Why my fix is correct : The name of columns in the database are 'latitude' and 'longitude' so the queryis executed correctly now.

## BUG_07
- Location : [`StatsCard.jsx`](./starter-code/frontend/src/components/StatsCard.jsx), Line Number : 8-15
    - What was wrong : Unnecessary state `displayValue` was used and `useEffect` was not used.
    - Fix : Remove `displayValue` state and `useEffect` and used the prop directly.
    - Why my fix is correct : `displayValue` state was unnecessary and `useEffect` was not used.
- Location : [`StatsCard.jsx`](./starter-code/frontend/src/components/StatsCard.jsx), Line Number : 21-26
    - What was wrong : `handleClick` function uses count inside useCallback without dependency array.
    - Fix : Added a functional counter with onAlert as dependency array.
    - Why my fix is correct : In the older approach without any dependency array, the count was not updated correctly and it was not re-rendered. In my fix, the count is updated correctly because of the functional counter and it is re-rendered correctly.
- Location : [`Counter.jsx`](./starter-code/frontend/src/components/Counter.jsx), Line Number : 12
    - What was wrong : The count was being updated incorrectly using `count + 1`.
    - Fix : Used a functional counter with `count => count + 1`.
    - Why my fix is correct : The count was being updated incorrectly using `count + 1` which might result in stagnation of count because of the re-rendering issue, my approach makes sure that the latest count is always used.
- Location : [`ActivityList.jsx`](./starter-code/frontend/src/components/ActivityList.jsx), Line Number : 5-14
    - What was wrong : `useEffect` was used and it cause the rendering of the component 2 times.
    - Fix : Replaced `useEffect` with `useMemo`.
    - Why my fix is correct : `useEffect` was used and it cause the rendering of the component 2 times and in my fix `useMemo` is used which cause the rendering of the component only once.

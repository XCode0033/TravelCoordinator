
12/6/26
**React**
 - Typescript
 - Tailwind CSS


# 12/7/26
## Authentication
### The Plan:
User starts on the register page. 
Two pages,
- `/register`
    - `email`
    - `password`
    - `display_name`

    - *Normal route* 

        `create account`button -> 'Account created! please log in!' -> `/login` -> `/home`

    - *Already have an account?*

    `login`button -> `/login` -> `/home`

    - **Register through google*

        `register through google` -> `/google` -> `/home`

    **For app auth**

    - When the user registers, clicking `create account` results in the user being redirected to the `/login` page. A success message appears and asks the user to now enter their details to log in. 
        - I need to figure out how the message appears.
            - I'll use query params.
    

    **For Google auth**
    - When the user clicks `register with google`, they're redirected to the google auth page and are redirected to the `/home` page after a successful login.

    - **The google page heading straight to `/home` and not `/login` like `register` does, is intentional.**

   **Error Interactions**
     - 

- `/login`
    - `email`
    - `password`
    **User does not need the `display_name` as per `accessSchema`**

    *Normal route*

    `/login` -> `/home`

    *Login with google*
    `login with google` -> `/google auth` -> `/home`

    *'Dont have an account? `Register` '*

    `register button` -> `/register`


    **Error interactions**
    - 
    


    *Currently working on**
    `/login` page
    *notice*
    Should i have `isLoggedIn` on the login page to be set to `true` apon success or once they make it to the new page? i assume set it to `true` before they move so it has the proof needed.
    **Completed**
    `Register` 
    - Adds user to DB
    - Rejects duplicates with `409`
    - Redirects to `/login` successfully
    
    **Note**
    Look at login before proceeding. I'm tired so im going to just commit right now. claude wired it so it works. I need to look at it.

    - Added router to react
    - Wired up `/register`, `/login` and both succeed properly.
    - **Did not** wire OAuth. Later task.
    
    **Errors I ran into**
    `${API_URL}/register`
     - (fixed)I though the api_url was /api/auth but its the http://localhost:8004 so i needed to add `/api/auth/register`
        - I checked postman and saw that it worked which meant it wasn't a server issue. Wasn't a server <-> react issues just router issue.



    ## Design Decisions
    - Using query params to create the success message given from `register`
    - Successful `register` redirects user to `/login` for re-entry.



# 12/8/26

# 12/12/26
did a little bit of work learning tests.
do 5-6 from claude on the most recent test. Already confirms that the email, username, and password inputs are textable.


# 12/13/26
1. OAuth from register and login are wired correctly. Just using an <a>
2. added `FRONTEND_URL` to `.env`(top level) & `.env.test`
3. Changed the route to the `process.env.FRONTEND_URL`


### Bugs i ran into
When I went to redirect from the login to the home, it said something about sessions being inactive and did i install `express-sessions`.
This is because I forgot to add `session:false` to the routes since I'm using jwt.






**Production decision**
The payer can e 


## 12/24/26
FRONTEND 12/24/26

Todo:
1. Expenses page
    For now, just have it all be on one page,
    - Main page
        - Get all
        - Find by id
        - Delete button/edit button inside the expense
        - Collapsable sidebar pannel that allows create.



- Completed
    - state setup
    - `paid_by` requires user?.user_id which comes from descructured {user} using useAuth() content
        - src/AuthContext.tsx
    - **Added `name` to expense**



## 12/25/26
**Make sure to look at if the branches are synced before doing anything.**

Built expenses page with `<Link>` from home to expenses.
    - Purpose: be a resuable piece for personal and shared. Soonest case is to be a moving(of sorts) menue
        - Built logic, **double check completeness before moving on**
        - builf the options piece for priority

## 12/26/26

- Todo:
    - Test get?
    - Build createExpensePiece
        -  Work on JSX and add `<CreateExpensePiece />` to `expenses`
    - Delete

later: Find by id, patch

- Completed:
    - Created `Priority` type in `expenseType.ts`

## 12/27/26

- Completed: 
    - `delete`
        - Created the message that show's up upon successful deletion.

    - `id`
        - create separate page that'll also be used for patch when added.
    


## 12/29/26


Building parties.

## When i return
 - Look at patch and the patch test since claude did pretty much all of that. Also delete this.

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
    


    ## Design Decisions
    - Using query params to create the success message given from `register`



# 12/8/26
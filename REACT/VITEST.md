Maybe delete later depending on what I want to do, but here's a log of what im doing in order

`npm run test`

- Added `.vitest/` to `gitignore`

- npm install -D vitest
- package.json
    - scripts
        - "test":"vitest --watch"

**to make the vite stuff work globally, allowing me to not do import**

- vite config

    - /// <reference types="vitest/config" /> must be the very first line
    - test: {globals:true} makes the testing tools global

- ts config
    - "types":["vitest/client"], ["vitest/globals"]


test shape

it/test("test", () => {

})

or 
it/test("test", {}, () => {
    
})
The extra {} has keywords like 
{skip:true}, skips test
{todo:true}, lets it remain unused and notifies you.
{fails:true}, test will always fail
{only: true}, only runs this test

Describe has the same thing with more options.

*beforeEach / afterEach*
beforeEach(() => {
    console.log("Hi")
})
- runs before/after each test

*beforeAll / afterAll*
beforeAll(() => {
    console.log("Hi")
})
- runs before/after all tests

- The are scoped to whatever block they're in. If outside all the blocks then they run globally.














**Most likely setup**
- This i can use mostly as boiler plate due to the near 100% change of me needing to test user input at least.

`import {render, screen} from '@testing-library/react`

`import {MemoryRouter} from 'react-router-dom`

`import userEvent from '@testing-library/user-event`

`import myAssociatedPieces from '@project-folder`


**When targeting something that uses router?**

## Using Vitest
**Some notes**
- If a test is returning red
    - Check the test first
        - Check each component of the test,
            - Where is it failing?
            - Where is the part thats failing targeting?
            - Is it the test or the other files?
        - Test syntax
            **MemoryRouter**
            ```TS
            render(
            <MemoryRouter initialEntries={['']}>
            <target />
            </MemoryRouter>
            )
            ```

            **Mocks**
            ```TS
            globalThis.fetch = vi.fn()
            .mockResolvedValueOnce(
                ok: true | false
                json: async() => ({}) | json: async() => ({user: {user_id:1, email:'time2shine@gmail.com'}})
            ) | .mockRejectedValueOnce(new Error(''))
            ```


    - Check the other files
        - Trying to see if the error message appears on screen?
            - test for error message using `findByText` and it doesn't work?
                - Check the file and see if JSX has the logic to show it
    - Does the file being targeted, like `Home.tsx` require memory router because it uses `useNavigate` or `useSearchParams`?
        
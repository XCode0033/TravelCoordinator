
import {sum} from './sumFunction'
import {getByText, render, screen, waitFor} from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import Register from '../Pages/Register'
import Login from '../Pages/Login'
import Home from '../Pages/Home'
import { AuthProvider } from '../AuthContext'
import userEvent from '@testing-library/user-event'
import { API_URL } from '../../tools/API_URL'
import ExpenseBlock from '../Components/ExpenseBlock'
import type { Expense } from '../../../types/expenseType'
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    }
})


it("test sum", () => {
    expect(sum(1,2)).toBe(-1)
})

it('tests the apples market', () => {
    // Arrange: real object, then wrap one method as a spy
    const market = {
        getApples: () => 100
    }
    vi.spyOn(market, 'getApples')

    //Act: Call it like normal code would
    const result = market.getApples()

    //Assert: Check both the return value AND that it was called
    expect(result).toBe(100) // <-- amount of apples, not status code
    expect(market.getApples).toHaveBeenCalled()
    expect(market.getApples).toHaveBeenCalledTimes(1)

})

it('renders the register heading', () => {
    render(
        <MemoryRouter>
        <Register />
        </MemoryRouter>
    )

    expect(screen.getByText('Register')).toBeInTheDocument()
})

it('lets you type into the email input', async() => {
    render(
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    )

    const emailInput = screen.getByPlaceholderText('email')
    await userEvent.type(emailInput, 'test@example.com')

    expect(emailInput).toHaveValue('test@example.com')
})

it("Lets you type into all 3 register inputs", async () => {
    render(
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    )

    const email = screen.getByPlaceholderText('email')
    const display_name = screen.getByPlaceholderText('display name')
    const password = screen.getByPlaceholderText('password')

    await userEvent.type(email, 'tester@example.com')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.type(display_name, 'Joestar12')
    
    expect(email).toHaveValue('tester@example.com')
    expect(password).toHaveValue('Minecraft123')
    expect(display_name).toHaveValue('Joestar12')
})

it('Shows an error message when registration fails.', async() => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
        ok:false,
        json:async () => ({message: 'Email already in use.'})
    })

    render(
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    )
    const email = screen.getByPlaceholderText('email')
    const display_name = screen.getByPlaceholderText('display name')
    const password = screen.getByPlaceholderText('password')
    const submitButton = screen.getByRole('button', {
        name: /submit/i
    })
    
    await userEvent.type(email, 'tester@gmail.com')
    await userEvent.type(display_name, 'Joestar12')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.click(submitButton)
    
    const error = await screen.findByText('Email already in use.')
    
    expect(email).toHaveValue('tester@gmail.com')
    expect(display_name).toHaveValue('Joestar12')
    expect(password).toHaveValue('Minecraft123')
    expect(error).toBeInTheDocument()
   
})

it('Navigates to /login on successful registration', async() => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
        ok:true,
        json: async() => {}
    })
    render(
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    )
    const email = screen.getByPlaceholderText('email')
    const display_name = screen.getByPlaceholderText('display name')
    const password = screen.getByPlaceholderText('password')
    const submitButton = screen.getByRole('button', {
        name: /submit/i
    })
    
    await userEvent.type(email, 'tester@gmail.com')
    await userEvent.type(display_name, 'Joestar12')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.click(submitButton)

    expect(email).toHaveValue('tester@gmail.com')
    expect(display_name).toHaveValue('Joestar12')
    expect(password).toHaveValue('Minecraft123')
    expect(mockNavigate).toHaveBeenCalledWith('/login?registered=true')

})


it('Shows an error message on invalid login', async() => {
    globalThis.fetch = vi.fn()
        .mockResolvedValueOnce({ ok:false, json: async() => ({}) }) // AuthProvider's mount-time /me check
        .mockResolvedValueOnce({
            ok:false,
            json: async() => ({message: 'Login failed.'}) // check server if im having issues with this
        })

    render(
        <MemoryRouter>
            <AuthProvider>
                <Login />
            </AuthProvider>
        </MemoryRouter>
    )

    const email = screen.getByPlaceholderText('email')
    const password = screen.getByPlaceholderText('password')
    const submitBtn = screen.getByRole('button')

    await userEvent.type(email, 'tester@gmail.com')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.click(submitBtn)

    const error = await screen.findByText('Login failed.')
    expect(email).toHaveValue('tester@gmail.com')
    expect(password).toHaveValue('Minecraft123')
    expect(error).toBeInTheDocument()
    console.log('error: ', error)
    


})

it('Shows the welcome message when /me succeeds', async() => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
        ok:true,
        json: async() => ({
            user: {user_id:1, email:'tester@gmail.com', display_name:'Tester'}

        })
    })

    render(
        <MemoryRouter>
            <Home />
        </MemoryRouter>
    )

    const welcomeText = await screen.findByText('Welcome, Tester (tester@gmail.com)')
    expect(welcomeText).toBeInTheDocument()
})

it(' register catch block works and returns "Something went wrong, please try again"', async() => {
    globalThis.fetch = vi
    .fn()
    .mockRejectedValueOnce(new Error('Something went wrong, please try again'))
    render (
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    )

    const email = screen.getByPlaceholderText('email')
    const password = screen.getByPlaceholderText('password')
    const submitBtn = screen.getByRole('button')

    await userEvent.type(email, 'tester@gmail.com')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.click(submitBtn)
    const error = await screen.findByText('Something went wrong, please try again')
    expect(error).toBeInTheDocument()
})

it('Login navigates to /home?loggedIn=true on success', async() => {
    globalThis.fetch = vi.fn()
        .mockResolvedValueOnce({ ok:false, json: async() => ({}) }) // AuthProvider's mount-time /me check
        .mockResolvedValueOnce({
            ok:true,
            json: async() => ({ user: { user_id:1, email:'tester@gmail.com', display_name:'Tester' } })
        })

    render(
        <MemoryRouter>
            <AuthProvider>
                <Login />
            </AuthProvider>
        </MemoryRouter>
    )

    const email = screen.getByPlaceholderText('email')
    const password = screen.getByPlaceholderText('password')
    const submitBtn = screen.getByRole('button')

    await userEvent.type(email, 'tester@gmail.com')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.click(submitBtn)

    expect(email).toHaveValue('tester@gmail.com')
    expect(password).toHaveValue('Minecraft123')
    expect(mockNavigate).toHaveBeenCalledWith('/home?loggedIn=true')

})


it('login network failure for catch block', async() => {
    globalThis.fetch = vi.fn()
        .mockResolvedValueOnce({ ok:false, json: async() => ({}) }) // AuthProvider's mount-time /me check
        .mockRejectedValueOnce(new Error('Something went wrong. Please try again.'))

    render(
        <MemoryRouter>
            <AuthProvider>
                <Login />
            </AuthProvider>
        </MemoryRouter>
    )

    const email = await screen.findByPlaceholderText('email')
    const password = await screen.findByPlaceholderText('password')
    const button = await screen.findByRole('button')

    await userEvent.type(email, 'tester@gmail.com')
    await userEvent.type(password, 'Minecraft123')
    await userEvent.click(button)
    expect(email).toHaveValue('tester@gmail.com')
    expect(password).toHaveValue('Minecraft123')

    const error = await screen.findByText('Something went wrong. Please try again.')
    expect(error).toBeInTheDocument()
})

// Just do the home section now. Login and register are good and I'll leave the new stuff for tomorrow.

it('/me network failure path', async() => {
    globalThis.fetch = vi.fn()
    .mockRejectedValueOnce(new Error('Session failed'))

    render(
        <MemoryRouter>
            <Home />
        </MemoryRouter>
    )

    const error = await screen.findByText('Session failed')
    expect(error).toBeInTheDocument()
})


it('/me failure', async() => {
    globalThis.fetch = vi.fn()
    .mockResolvedValueOnce({
        ok:false,
        json: async() => ({})
    })

    render(
        <MemoryRouter>
            <Home />
        </MemoryRouter>
    )


    const error = await screen.findByText('Could not gather data.')
    expect(error).toBeInTheDocument()
})

describe('banner tests', () => {
    it('Shows the "registered" banner when arriving from the registration to login screen', async() => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({ ok:false, json: async() => ({}) }) // AuthProvider's mount-time /me check

        render(
        <MemoryRouter initialEntries={['/login?registered=true']}>
            <AuthProvider>
                <Login />
            </AuthProvider>
        </MemoryRouter>

        )
    
        const successBanner = screen.getByText('Account created! Please log in.')
    
        expect(successBanner).toBeInTheDocument()
    });

    it('Does not show the registered banner for a normal visit', async() => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({ ok:false, json: async() => ({}) }) // AuthProvider's mount-time /me check

        render(
            <MemoryRouter>
                <AuthProvider>
                    <Login />
                </AuthProvider>
            </MemoryRouter>
        )

        const successBanner = screen.queryByText('Account created! Please log in.')

        expect(successBanner).not.toBeInTheDocument
    })
    
})


describe('Expense block suite', () => {
    const mockExpense: Expense = {
        expense_id: 1,
        created_by: 10,
        paid_by: 10,
        name: 'Test Expense',
        description: 'A test description',
        amount: 50,
        currency: 'USD',
        location: 'Test Location',
        priority: 'medium',
        is_estimated: false,
    }

    it('Renders the field names correctly given a sample expense object.', async() => {
        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

       expect(screen.getByText('Test Expense')).toBeInTheDocument()
       expect(screen.getByText('medium')).toBeInTheDocument()
       expect(screen.getByText('$50')).toBeInTheDocument()
       expect(screen.getByText('A test description')).toBeInTheDocument()
       expect(screen.getByText('USD')).toBeInTheDocument()
       expect(screen.getByText('Test Location', { exact: false })).toBeInTheDocument()
    })

    it('Inspect link shows when showInspectLink is true.', async() => {
        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        expect(screen.getByText('Inspect')).toBeInTheDocument()
    })

    it('Inspect link is hidden when showInspectLink is false.', async() => {
        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={false}
                />
            </MemoryRouter>
        )

        expect(screen.queryByText('Inspect')).not.toBeInTheDocument()
    })

    it('onDelete is called once with the expense id when Delete is clicked', async() => {
        const mockDelete = vi.fn()

        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={mockDelete}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        const deleteButton = screen.getByRole('button', {name: 'Delete'})
        await userEvent.click(deleteButton)

        expect(mockDelete).toHaveBeenCalledTimes(1)
        expect(mockDelete).toHaveBeenCalledWith(mockExpense.expense_id)
    })

    it('Clicking Edit switches to the editable inputs', async() => {
        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        await userEvent.click(screen.getByRole('button', {name: 'Edit'}))

        expect(screen.getByPlaceholderText('Name')).toBeInTheDocument()
        expect(screen.getByRole('button', {name: 'Save'})).toBeInTheDocument()
        expect(screen.getByRole('button', {name: 'Cancel'})).toBeInTheDocument()
    })

    it('Typing into an edit input updates its value', async() => {
        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        await userEvent.click(screen.getByRole('button', {name: 'Edit'}))

        const nameInput = screen.getByPlaceholderText('Name')
        await userEvent.clear(nameInput)
        await userEvent.type(nameInput, 'Changed Name')

        expect(nameInput).toHaveValue('Changed Name')
    })

    it('Cancel reverts edits and leaves edit mode', async() => {
        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        await userEvent.click(screen.getByRole('button', {name: 'Edit'}))

        const nameInput = screen.getByPlaceholderText('Name')
        await userEvent.clear(nameInput)
        await userEvent.type(nameInput, 'Changed Name')
        expect(nameInput).toHaveValue('Changed Name')

        await userEvent.click(screen.getByRole('button', {name: 'Cancel'}))

        expect(screen.queryByPlaceholderText('Name')).not.toBeInTheDocument()
        expect(screen.getByText('Test Expense')).toBeInTheDocument()
    })

    it('Save sends a PATCH request with the right URL and body', async() => {
        const mockFetch = vi.fn().mockResolvedValueOnce({
            ok: true,
            json: async() => ({ updated_expense: { ...mockExpense, name: 'Changed Name' } })
        })
        globalThis.fetch = mockFetch

        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={vi.fn()}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        await userEvent.click(screen.getByRole('button', {name: 'Edit'}))

        const nameInput = screen.getByPlaceholderText('Name')
        await userEvent.clear(nameInput)
        await userEvent.type(nameInput, 'Changed Name')
        await userEvent.click(screen.getByRole('button', {name: 'Save'}))

        await waitFor(() => expect(mockFetch).toHaveBeenCalledWith(
            `${API_URL}/api/me/patchPersonalExpense/${mockExpense.expense_id}`,
            expect.objectContaining({
                method: 'PATCH',
                credentials: 'include',
                body: JSON.stringify({
                    name: 'Changed Name',
                    description: mockExpense.description,
                    amount: mockExpense.amount,
                    currency: mockExpense.currency,
                    location: mockExpense.location,
                    priority: mockExpense.priority,
                })
            })
        ))
    })

    it('Save calls onPatch with the server response on success', async() => {
        const updatedExpense = { ...mockExpense, name: 'Changed Name' }
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
            ok: true,
            json: async() => ({ updated_expense: updatedExpense })
        })
        const mockPatch = vi.fn()

        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={mockPatch}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        await userEvent.click(screen.getByRole('button', {name: 'Edit'}))
        const nameInput = screen.getByPlaceholderText('Name')
        await userEvent.clear(nameInput)
        await userEvent.type(nameInput, 'Changed Name')
        await userEvent.click(screen.getByRole('button', {name: 'Save'}))

        // on success it exits edit mode; the displayed name still comes from
        // the original `expense` prop, since onPatch is just a callback here
        // and nothing re-renders this component with a new prop in this test.
        await screen.findByRole('button', {name: 'Edit'})

        expect(mockPatch).toHaveBeenCalledTimes(1)
        expect(mockPatch).toHaveBeenCalledWith(updatedExpense)
    })

    it('Save failure keeps the block in edit mode and shows an error', async() => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
            ok: false,
            json: async() => ({ error: 'Could not update expense.' })
        })
        const mockPatch = vi.fn()

        render(
            <MemoryRouter>
                <ExpenseBlock
                expense={mockExpense}
                onDelete={vi.fn()}
                onPatch={mockPatch}
                showInspectLink={true}
                />
            </MemoryRouter>
        )

        await userEvent.click(screen.getByRole('button', {name: 'Edit'}))
        await userEvent.click(screen.getByRole('button', {name: 'Save'}))

        expect(await screen.findByText('Could not update expense.')).toBeInTheDocument()
        expect(mockPatch).not.toHaveBeenCalled()
        expect(screen.getByRole('button', {name: 'Save'})).toBeInTheDocument()
    })
})
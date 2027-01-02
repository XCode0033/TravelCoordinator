import { useState, useEffect } from "react";
import type {Party as PartyType} from  '../../../../types/partyType'
import { API_URL } from "../../../tools/API_URL";
import { useAuth } from "../../AuthContext";
import { Link } from "react-router-dom";
import PartyBlock from "../../Components/PartyBlock";
// Quickview of Party
// export interface Party {
//     party_id:number;
//     party_name:string;
//     role:'owner' | 'planner' | 'payer' | 'member';
//     member_count:number;
// }


const Party = () => {
    //Party specific
    const [parties, setParties] = useState<PartyType[]>([])
    const [name, setName] = useState<string>('')


    // Auxillary
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)
    const [message, setMessage] = useState<string | null>(null)
    const {user} = useAuth()

    useEffect(() => {
        async function loadParties(){
            setMessage(null)
            setIsLoading(true)
            setError(null)
            try{
                const res = await fetch(`${API_URL}/api/me/parties`, {
                credentials:'include',
            })
            const data = await res.json()

            if(!res.ok){
                setError(data.error ?? 'Could not load data.')
                console.log('Could not load data from loadParties')
                return;
            }
            setParties(data.parties)
            }catch(error){
                setError('Session failed.')
                console.log('Session failed: ', error)
            }finally{
                setIsLoading(false)
            }
        }
       loadParties()
    },[])
    return ( 
    
    <>
    <div id="page-container" className="flex flex-col">
        <h1>Parties</h1>
        <Link to={'/Expenses'}>To Expenses</Link>
        <Link to={'/Home'}>To Home</Link>
        {isLoading && <p>Loading...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {parties.map((party) => (
            <PartyBlock 
            key={party.party_id}
            party={party}
            />
        ))}
    </div>
    </> 

);
}
 
export default Party;

import type { Party } from "../../../types/partyType";

// Quickview of Party
// export interface Party {
//     party_id:number;
//     party_name:string;
//     role:'owner' | 'planner' | 'payer' | 'member';
//     member_count:number;
// }
type Props = {
    party:Party;
    // onDelete:(id:number) => void;
}

const PartyBlock = ({party}:Props) => {
    return ( 
        <>
        <div className="text-gray-400">
            <h3 id="name">{party.party_name}</h3>
            <p id="role">{party.role}</p>
            <p id="member_count">{party.member_count}</p>
        </div>
        </>
     );
}
 
export default PartyBlock;
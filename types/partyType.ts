export interface Party {
    party_id:number;
    party_name:string;
    role:'owner' | 'planner' | 'payer' | 'member';
    member_count:number;
}
import ListScenarios from '../../components/listscenarios/ListScenarios';
import { getServerSession } from 'next-auth';
import  authOptions from "../../app/lib/configs/auth/authOptions";

export default async function Scenarios() {     
    const session= await getServerSession(authOptions) 
    if(session && session.user)  {  
        return ( 
            <ListScenarios />
        )
    }
    else return ;
}
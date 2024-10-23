import ListScenarios from '../../components/listscenarios/ListScenarios';
import { getSession } from '../lib/authenticate';

export default async function Scenarios() {     
    const session = await getSession() 
    if(session && session.user)  {  
        return ( 
            <ListScenarios />
        )
    }
    else return ;
}
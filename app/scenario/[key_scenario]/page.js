import Scenario from "../../../components/scenario/Scenario";
import { getSession } from '../../lib/authenticate';

export default async function LoadScenario({ params }) {
  const session = await getSession();
  if(session && session.user){
    return (
      <Scenario 
        initScenario={ { properties: { title: decodeURIComponent(params.key_scenario)}, blocks: [ {} ]} } 
      />
    );
  }
  else {
    return ;
  }
  
}
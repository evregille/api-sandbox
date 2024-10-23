import Scenario from "../../components/scenario/Scenario";
import {getSession} from '../lib/authenticate'

export default async function Page() {
  const session = await getSession();
  if(session && session.user){
    return (
      <Scenario /> 
    );
  }
  else return ;
}

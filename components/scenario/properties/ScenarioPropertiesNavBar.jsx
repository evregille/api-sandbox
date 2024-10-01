import classes from './ScenarioPropertiesNavBar.module.css'
import Icon from '../../icon/Icon';
import Tooltip from '../../tooltip/Tooltip';
const HELP_URL = "https://www.notion.so/teammetronome/Tool-Api-Sandbox-10a606305b6d80fcafb8cf3747498aa7";

export default function ScenarioPropertiesNavBar({onClickSaveScenario, children}){
    return(
        <div className={classes.navbar}>
            <div className={classes.navLeft}>{children}</div>
            <div className={classes.navRight}>
                <Tooltip tooltipText={"Save Scenario"}>
                    <Icon onClickMethod={()=>{onClickSaveScenario()}} iconClassName={"fa fa-fw fa-save"} />
                </Tooltip> 
                <Tooltip tooltipText={"Help"}>
                    <Icon onClickMethod={ () => {window.open(HELP_URL, '_blank').focus();}} iconClassName={"fa fa-fw fa-question"} />    
                </Tooltip>
                {/* <Icon onClickMethod={()=>{}} iconClassName={"fa fa-fw fa-trash"} /> 
                <Icon onClickMethod={()=>{}} iconClassName={"fa fa-fw fa-copy"} />  */}
            </div>
        </div>
    )
}
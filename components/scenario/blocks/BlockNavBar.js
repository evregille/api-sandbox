import classes from './BlockNavBar.module.css';
import Icon from '../../icon/Icon';
import Tooltip from  '../../tooltip/Tooltip';

export function BlockNavBar({ deleteBlock, duplicateBlock, blockIndex, exportCurlCommand }){
    return(
        <nav className={classes.navbar}>
            <div className={classes.navLeft}>API Block {blockIndex}</div>
            <div className={classes.navRight}>
                <Tooltip tooltipText={"Copy CURL Cmd"}><Icon onClickMethod = {(e) => exportCurlCommand(e, blockIndex)} iconClassName={"fa fa-fw fa-code"} /></Tooltip>
                <Tooltip tooltipText={"Delete API Request"}><Icon onClickMethod = {(e) => deleteBlock(e, blockIndex)} iconClassName={"fa fa-fw fa-trash"} /></Tooltip>
                <Tooltip tooltipText={"Duplicate"}><Icon onClickMethod = {(e) => duplicateBlock(e, blockIndex)} iconClassName={"fa fa-fw fa-copy"} /></Tooltip>
            </div>
        </nav>
    )
}

export function WebhookViewerNavBar({ refresh }){
    return(
        <nav className={classes.navbar}>
            <div className={classes.navLeft}>Webhook Events Viewer</div>
            <div className={classes.navRight}>
                <Tooltip tooltipText={"Refresh"}><Icon onClickMethod = {refresh} iconClassName={"fa fa-fw fa-refresh"} /></Tooltip>
            </div>
        </nav>
    )
}


export function IngestorNavBar({ deleteIngestor, ingestorIndex }){
    return(
        <nav className={classes.navbar}>
            <div className={classes.navLeft}>Events Ingestor</div>
            <div className={classes.navRight}>
            <Tooltip tooltipText={"Delete Ingestor"}><Icon onClickMethod = {(e) => deleteIngestor(e, ingestorIndex)} iconClassName={"fa fa-fw fa-trash"} /></Tooltip>
            </div>
        </nav>
    )
}
import classes from './Tooltip.module.css';

export default function Tooltip({tooltipText, children}){
    return (
        <div className={classes.tooltip}>
            <span className={classes.tooltiptext}>{tooltipText}</span>
            {children}
        </div>
    )
}
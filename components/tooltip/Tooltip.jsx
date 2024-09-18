import classes from './Tooltip.module.css';

export default function Tooltip({tooltipText, children}){
    console.log(tooltipText)
    return (
        <div className={classes.tooltip}>{children}
            <span className={classes.tooltiptext}>{tooltipText}</span>
        </div>
    )
}
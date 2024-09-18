import classes from './messages.module.css'

export function Message({type, children}){
    return(
        <span className={ `${classes.message} ${classes[type]}` }>
            {children} 
        </span>
    )
}
    
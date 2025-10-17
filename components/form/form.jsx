import classes from './form.module.css';

export function Select({ label, selectedValue, onChangeMethod, options, id}){
    return (
        <div className={classes.container}>
            <Label>{label}</Label>
            <select 
                name={id} 
                id={id}
                value={ selectedValue }
                onChange={ onChangeMethod }
            >
                <option value={""}></option>
                {options.map((o, idx) => {
                    return(
                        <option key={idx} value={o}>{o}</option>
                    )
                })}
            </select>
        </div>
    )
}

export function Label({ labelSize, children }){
    return (
        <div className={classes.container}>
            <label><span className={`${labelSize && labelSize === 'small' ? classes.labelSmall : ''}`}>{children}</span></label>
        </div>)
}

export function Input({ label, selectedValue, onChangeMethod, id, type, countRows, labelSize}){
    return (
        <div className={classes.container}>
             <Label labelSize={labelSize}>{label}</Label>
            {
                countRows && <textarea 
                    name={id}
                    id={id}
                    value={ selectedValue }
                    onChange={ onChangeMethod }
                    row= {countRows}
                />
            }
            { 
                !countRows && <input 
                    name={id}
                    id={id}
                    value={ selectedValue }
                    onChange={ onChangeMethod }
                    type= { type ? type : 'text'}
                />
            
            }
             
        </div>
    )
}

export function DatePicker({ label, selectedValue, onChangeMethod, id, min, max }){
    return (
        <div className={classes.container}>
            <Label>{label}</Label>
            <input 
                className={classes.datePicker}
                name={id}
                id={id}
                value={ selectedValue }
                onChange={ onChangeMethod }
                type= {'date'}
                min={min}
                max={max}
            /> 
        </div>
    )
}


export function CheckBoxList({list, onClickCheckBox}){
    return(
        <div className={classes.checkboxList}>
            {list && list.map((l, idx) => {
                return (
                    <CheckBox 
                        key={idx} 
                        id={l.value} 
                        value={l.value}
                        checked={l.checked} 
                        required={l.required}
                        onClickCheckBox={onClickCheckBox}
                    />
                );
            })}
        </div>
    )
}

function CheckBox({id, value, checked, required, onClickCheckBox}){
    return (
        <div className={classes.checkboxItem}>
            <input 
                type="checkbox" 
                id={id} 
                name={id} 
                value={value} 
                checked={checked} 
                onClick={onClickCheckBox}
                onChange = { () => {}}
            />
            <span className={classes.labelCheckbox}>{value} {required && <span className={classes.required}>(required)</span>}</span>
        </div>
       
    )
}
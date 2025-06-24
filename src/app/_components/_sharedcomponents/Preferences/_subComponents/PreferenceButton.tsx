import * as React from 'react';
import { Button } from '@mui/material';
import { IButtonType } from '@/app/_components/_sharedcomponents/Preferences/Preferences.types';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';


function PreferenceButton(buttonType: IButtonType) {
    const hasBackgroundColor = buttonType.sx &&
        typeof buttonType.sx === 'object' &&
        'backgroundColor' in buttonType.sx;
    const hasHoverStyle = buttonType.sx &&
        typeof buttonType.sx === 'object' &&
        '&:hover' in buttonType.sx;
    const styles = {
        buttonStyle:{
            ...(hasBackgroundColor ? {} : { background: buttonType.disabled ? '#404040' : buttonType.variant === 'concede' ? 'linear-gradient(#380707, #380707) padding-box,' +
                'linear-gradient(#7C0707, #C40000) border-box' : 'linear-gradient(#ae904c, #ae904c) padding-box,' +
                'linear-gradient(#404040,rgb(234, 247, 90)) border-box',
            }),
            color: '#FFF',
            fontSize: '16px',
            border: '1px solid transparent',
            // borderRadius: '10px',
            pt:'5px',
            pb:'5px',
            '&:hover': {
                ...(hasHoverStyle ? {} : { background: buttonType.variant === 'concede' ? 'linear-gradient(#7C0707, #C40000) padding-box, ' +
                    'linear-gradient(#7C0707, #C40000) border-box' : 'linear-gradient(#ae904c,rgb(210, 175, 93)) padding-box,' +
                    'linear-gradient(#404040,rgb(234, 247, 90)) border-box' }),
                boxShadow: 'none',
            },
            '&:disabled': {
                backgroundColor: '#404040',
                color:'#FFF'
            },
            // transform: 'skewX(-5deg)',
            ...(buttonType.sx || {})
        },
        buttonContainer:{
            alignItems: 'center',
            display: 'flex',
            flexDirection: 'row',
        }
    }

    return (
        <Button
            variant="contained"
            sx={styles.buttonStyle}
            disabled={buttonType.disabled ? buttonType.disabled : !buttonType.buttonFnc}
            onClick={buttonType.buttonFnc}
        >
            {buttonType.text ? buttonType.text : <ArrowBackIosNewIcon fontSize="small" />}
        </Button>
    );
}
export default PreferenceButton;

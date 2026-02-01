import { Box, Button, Typography } from '@mui/material';


export type ICardBack = {
    image: string,
    source: string,
    selected?: boolean,
    onClick?: () => void,
    disabled?: boolean,
}

function CardBack({ image, source, selected, onClick, disabled }: ICardBack) {
    const styles = {
        sleeveStyle:{
            backgroundImage: `url(${image})`,
            backgroundRepeat: 'no-repeat',
            aspectRatio: '367/512',
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            margin: '0 auto',
            borderRadius: '0.5rem',
            height:'9.5rem',
            opacity: disabled ? 0.5 : 1
        },
        buttonStyle:{
            border: '1px solid',
            borderColor: '#20344280',
            backgroundColor: selected ? '#32506680' : 'transparent',
            display: 'flex',
            height: '13.5rem',
            width: '10.5rem',
            flexDirection: 'column',
            alignItems: 'center',
            '&:hover': {
                backgroundColor: '#32506680', // slightly lighter/darker on hover
                boxShadow: 'none',
            },
            '&:disabled': {
                backgroundColor: '#404040',
                color: '#FFF',
                cursor: 'not-allowed',
                pointerEvents: 'auto',
            },
        },
        sleeveContainer:{
            width:'100%',
            height: '80%',
        },
        sourceContainer:{
            height:'20%',
            display:'flex',
            alignItems: 'center',
        }
    }

    return (
        <Button sx={styles.buttonStyle} onClick={onClick} disabled={disabled}>
            <Box sx={styles.sleeveContainer}>
                <Box sx={styles.sleeveStyle}/>
            </Box>
            <Box sx={styles.sourceContainer}>
                <Typography variant="h4" sx={{ mb:'0px' }}>{source}</Typography>
            </Box>
        </Button>
    );
}
export default CardBack;

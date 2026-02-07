import { Typography } from "@mui/material";
import { DISCLAIMER } from "@/app/_utils/commonStrings";

const Disclaimer: React.FC<{ alternativeText?: string, size?: string }> = ({ alternativeText, size }) => {
    const styles = {
        disclaimer: {
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center',
            fontSize: size ? size : '0.90rem',
        }
    };
    return (
        <Typography variant="body1" sx={styles.disclaimer}>
            {alternativeText ? alternativeText : DISCLAIMER}
        </Typography>
    );
};

export default Disclaimer;
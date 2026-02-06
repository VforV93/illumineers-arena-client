import { Typography } from "@mui/material";
import { DISCLAIMER } from "@/app/_utils/commonStrings";

const Disclaimer: React.FC = () => {
    const styles = {
        disclaimer: {
            position: 'absolute',
            bottom: 0,
            width: '100%',
            padding: '1rem',
            textAlign: 'center',
            fontSize: '0.90rem',
        }
    };
    return (
        <Typography variant="body1" sx={styles.disclaimer}>
            {DISCLAIMER}
        </Typography>
    );
};

export default Disclaimer;
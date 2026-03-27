import { useSelector } from 'react-redux';
import { lightTheme, darkTheme } from '../app/theme';

const useTheme = () => {
    const mode = useSelector((state) => state.theme.mode);
    const isDark = mode === 'dark';
    const theme = isDark ? darkTheme : lightTheme;
    return { theme, isDark, mode };
};

export default useTheme;

import {
  TextField, Button, Container, Typography, Stack, InputLabel,
  FormControl, Select, MenuItem, Box,
} from '@mui/material';
import { PhotoCamera } from '@mui/icons-material';
import { jwtDecode } from 'jwt-decode';
import { useState } from 'react';
import { useNavigate } from 'react-router';

function Register() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token"); // 로컬 스토리지에서 토큰 꺼내기
  const dToken = jwtDecode(token); // 디코딩
  const serverUrl = import.meta.env.VITE_SERVER_URL;
  const [files, setFile] = useState();
  const [title, setTitle] = useState();
  const [content, setContent] = useState();

  return (
    <Container maxWidth="sm" disableGutters>
      <Stack spacing={2.5}>
        <Typography variant="h4" textAlign="center">
          등록
        </Typography>

        <FormControl fullWidth>
          <InputLabel id="category-label">카테고리</InputLabel>
          <Select labelId="category-label" id="category" defaultValue="" label="카테고리">
            <MenuItem value={1}>일상</MenuItem>
            <MenuItem value={2}>여행</MenuItem>
            <MenuItem value={3}>음식</MenuItem>
          </Select>
        </FormControl>

        <TextField value={title} onChange={e => setTitle(e.target.value)} label="제목" fullWidth />
        <TextField value={content} onChange={e => setContent(e.target.value)} label="내용" fullWidth multiline rows={4} />

        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <PhotoCamera color="primary" />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography component="label" htmlFor="file-upload" variant="body2" sx={{ display: 'block', mb: 1 }}>
              첨부할 파일 선택
            </Typography>
            <Box
              onChange={(e)=>{
                const files = e.target.files;
                setFile(files);
              }}
              component="input"
              id="file-upload"
              type="file"
              accept="image/*"
              sx={{
                width: '100%',
                font: 'inherit',
                color: 'text.secondary',
                '&::file-selector-button': {
                  font: 'inherit',
                  border: '1px solid',
                  borderColor: 'primary.main',
                  borderRadius: 1,
                  color: 'primary.main',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  p: 1,
                  mr: 1,
                },
              }}
            />
          </Box>
        </Stack>

        <Button variant="contained" fullWidth onClick={()=>{
            if (!content.trim() || !title.trim()) {
                alert("제목/내용을 입력해주세요.");
                return;
            }
            const formData = new FormData();

            // 1. 게시글 내용 추가
            formData.append("content", content);
            formData.append("userId", dToken.userId);
            formData.append("title", title);

            // 2. 선택한 파일이 있다면 추가
            if (files) {
                for (let i = 0; i < files.length; i++) {
                    formData.append("file", files[i]);
                }
            }

            fetch(`${serverUrl}/feed`, {
              method: "POST",
              body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert(data.message);
                    navigate("/feed");
                } else {
                    alert(data.message || "등록에 실패했습니다.");
                }
            })
            .catch(err => {
                console.error(err);
                alert("에러가 발생했습니다.");
            })

        }}>
          등록하기
        </Button>
      </Stack>
    </Container>
  );
}

export default Register;
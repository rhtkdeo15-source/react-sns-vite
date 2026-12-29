import { useEffect, useState } from 'react';
import {
  Typography, Container, Box, Card, CardActionArea, CardMedia, CardContent,
  Dialog, DialogTitle, DialogContent, IconButton, DialogActions, Button,
  TextField, List, ListItem, ListItemText, ListItemAvatar, Avatar, Stack,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { jwtDecode } from 'jwt-decode';

function Feed() {

  // 로그인한 회원의 토큰 가져오기
  const token = localStorage.getItem("token");
  const dToken = jwtDecode(token);

  // 게시물 목록과 댓글 목록 저장
  const [list, setList] = useState([]);
  const [commentList, setCommentList] = useState([]);

  const serverUrl = import.meta.env.VITE_SERVER_URL;

  // 사용자가 선택한 게시물 저장
  const [selectedFeed, setSelectedFeed] = useState(null);

  // 사용자가 입력한 댓글 저장
  const [comment, setComment] = useState("");


  // 상세 모달 닫기
  function handleClose() {
    setSelectedFeed(null);
  }


  // ========================================
  // 게시물 목록 조회
  // ========================================
  function getFeedList(feedId){
    fetch(`${serverUrl}/feed/${dToken.userId}`)
      .then(res => res.json())
      .then(data => {
        console.log(data);

        if(data.success){

          // 조회한 전체 게시물 목록 저장
          setList(data.list);

          // 좋아요 변경 후 선택한 게시물 정보 갱신
          if(feedId != undefined){

            // 게시물 번호가 일치하는 게시물 찾기
            let feed = data.list.find(feed => feed.ID == feedId);

            if(feed){

              // 현재 보고 있는 상세 모달의 좋아요 정보만 변경
              setSelectedFeed(prev =>
                prev && prev.ID == feedId
                  ? {
                      ...prev,
                      SELECTED: feed.SELECTED,
                      LIKECNT: feed.LIKECNT
                    }
                  : prev
              );
            }
          }
        }
      })
  }


  // ========================================
  // 댓글 목록 조회
  // ========================================
  function getCommentList(feedId){
    fetch(`${serverUrl}/feed/comment?feedId=${feedId}&userId=${dToken.userId}`)
      .then(res => res.json())
      .then(data => {

        // 조회한 댓글 목록 저장
        if(data.success){
          setCommentList(data.commentList);
        }
      })
  }


  // ========================================
  // 댓글 좋아요 등록 및 취소
  // ========================================
  function changeCommentLike(e, commentId, kind){

    fetch(`${serverUrl}/feed/comment/like`, {
      method : "POST",
      headers : {"Content-type" : "application/json"},
      body : JSON.stringify({
        commentId : commentId,
        userId : dToken.userId,
        kind : kind
      })
    })
      .then(res => res.json())
      .then(data => {

        // 댓글 좋아요 처리가 성공하면 댓글 목록 다시 조회
        if(data.success){
          getCommentList(selectedFeed.ID);
        }
      })
  }


  // ========================================
  // 추가 : 게시물 좋아요 등록 및 취소
  // ========================================
  function changeFeedLike(e, feedId, kind){

    fetch(`${serverUrl}/feed/like`, {
      method : "POST",
      headers : {"Content-type" : "application/json"},
      body : JSON.stringify({
        feedId : feedId,
        userId : dToken.userId,
        kind : kind
      })
    })
      .then(res => res.json())
      .then(data => {

        // 게시물 좋아요 처리가 성공하면 게시물 목록 다시 조회
        if(data.success){
          getFeedList(feedId);
        }
      })
  }


  // 페이지에 처음 접속하면 게시물 목록 조회
  useEffect(() => {
    getFeedList();
  }, [])


  return (
    <Container maxWidth="xl" disableGutters>

      {/* 피드 제목과 게시물 개수 */}
      <Stack spacing={0.5} sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight={700}>
          피드
        </Typography>

        <Typography variant="body2" color="text.secondary">
          게시물 {list.length}개
        </Typography>
      </Stack>


      {/* 전체 게시물 목록 출력 */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
          gap: { xs: 2, sm: 2.5 },
        }}
      >

        {list.map((feed, index) => (
          <Card
            key={`${feed.ID}-${index}`}
            variant="outlined"
            sx={{
              borderRadius: 3,
              borderColor: 'divider',
              minWidth: 0,
              transition: 'box-shadow 0.2s, transform 0.2s',
              '&:hover': {
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10)',
                transform: 'translateY(-3px)',
              },
            }}
          >

            <CardActionArea
              onClick={() => {

                // 선택한 게시물의 댓글 목록 조회
                getCommentList(feed.ID);

                // 선택한 게시물의 정보 저장 및 상세 모달 열기
                setSelectedFeed(feed);
              }}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                justifyContent: 'flex-start',
              }}
            >

              {/* 게시물 이미지 출력 */}
              <Box sx={{ overflow: 'hidden', bgcolor: 'grey.100' }}>
                <CardMedia
                  component="img"
                  image={serverUrl + feed.IMGPATH}
                  alt={feed.TITLE}
                  loading="lazy"
                  decoding="async"
                  sx={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.3s',
                    '.MuiCardActionArea-root:hover &': {
                      transform: 'scale(1.04)'
                    },
                  }}
                />
              </Box>


              {/* 게시물 제목, 내용, 작성자 출력 */}
              <CardContent sx={{ p: 2, minWidth: 0 }}>

                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {feed.TITLE}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  noWrap
                  sx={{ mt: 0.5 }}
                >
                  {feed.CONTENT}
                </Typography>

                <Typography
                  variant="body2"
                  color="blue"
                  noWrap
                  sx={{ mt: 0.5 }}
                >
                  {feed.USERID}
                </Typography>

              </CardContent>

            </CardActionArea>
          </Card>
        ))}
      </Box>


      {/* ======================================== */}
      {/* 게시물 상세 모달 */}
      {/* ======================================== */}

      <Dialog
        open={selectedFeed !== null}
        onClose={handleClose}
        fullWidth
        maxWidth="lg"
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >

        <DialogTitle sx={{ pr: 6, fontWeight: 700 }}>

          {/* 선택한 게시물 제목 */}
          {selectedFeed?.TITLE}

          {/* 추가 : 게시물 좋아요 상태에 따라 하트 표시 */}
          {selectedFeed && (
            <>
              {selectedFeed.SELECTED == "1" ?

                // 좋아요가 눌린 상태라면 빨간색 하트 출력
                <Favorite
                  sx={{
                    fontSize : 20,
                    color : "red",
                    cursor : "pointer",
                    ml : 1
                  }}
                  onClick={e => changeFeedLike(
                    e, selectedFeed.ID, "D"
                  )}
                />

                :

                // 좋아요를 누르지 않았다면 빈 하트 출력
                <FavoriteBorder
                  sx={{
                    fontSize : 20,
                    color : "red",
                    cursor : "pointer",
                    ml : 1
                  }}
                  onClick={e => changeFeedLike(
                    e, selectedFeed.ID, "I"
                  )}
                />
              }

              {/* 게시물 전체 좋아요 개수 */}
              {selectedFeed.LIKECNT}
            </>
          )}

          {/* 모달 닫기 버튼 */}
          <IconButton
            onClick={handleClose}
            aria-label="닫기"
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>

        </DialogTitle>


        <DialogContent dividers>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>

            {/* 게시물 이미지와 내용 */}
            <Box sx={{ flex: 1, minWidth: 0 }}>

              {selectedFeed?.IMGPATH && (
                <Box
                  component="img"
                  src={serverUrl + selectedFeed.IMGPATH}
                  alt={selectedFeed.TITLE}
                  sx={{
                    display: 'block',
                    width: '100%',
                    maxHeight: '65vh',
                    objectFit: 'contain',
                    bgcolor: 'grey.100',
                    borderRadius: 2,
                  }}
                />
              )}

              <Typography variant="body1" sx={{ mt: 2 }}>
                {selectedFeed?.CONTENT}
              </Typography>

            </Box>


            {/* ======================================== */}
            {/* 댓글 영역 */}
            {/* ======================================== */}

            <Box sx={{ width: { xs: '100%', md: 300 }, flexShrink: 0 }}>

              <Typography variant="h6" fontWeight={700}>
                댓글
              </Typography>


              {/* 댓글 목록 반복 출력 */}
              <List>
                {commentList.map((comment) => (

                  <ListItem key={comment.COMMENTID} disableGutters>

                    {/* 댓글 작성자 프로필 */}
                    <ListItemAvatar>
                      <Avatar>
                        {comment.USERID.charAt(0).toUpperCase()}
                      </Avatar>
                    </ListItemAvatar>


                    <ListItemText
                      primary={comment.CONTENT}
                      secondary={
                        <>

                          {/* 댓글 작성자 아이디 */}
                          {comment.USERID} |

                          {/* 댓글 좋아요 상태에 따른 하트 */}
                          {comment.SELECTED == "1" ?

                            <Favorite
                              sx={{
                                fontSize : 15,
                                color : "red",
                                cursor : "pointer"
                              }}
                              onClick={e => changeCommentLike(
                                e, comment.COMMENTID, "D"
                              )}
                            />

                            :

                            <FavoriteBorder
                              sx={{
                                fontSize : 15,
                                color : "red",
                                cursor : "pointer"
                              }}
                              onClick={e => changeCommentLike(
                                e, comment.COMMENTID, "I"
                              )}
                            />
                          }

                          {/* 댓글 전체 좋아요 개수 */}
                          {comment.LIKECNT}

                        </>
                      }
                    />

                  </ListItem>
                ))}
              </List>


              {/* 댓글 입력창 */}
              <TextField
                value={comment}
                onChange={e => setComment(e.target.value)}
                label="댓글을 입력하세요"
                fullWidth
              />


              {/* 댓글 등록 버튼 */}
              <Button
                variant="contained"
                sx={{ mt: 1 }}
                onClick={() => {

                  // 댓글 내용이 없으면 등록 중단
                  if(!comment.trim()){
                    alert("댓글을 입력해주세요.");
                    return;
                  }

                  // 서버에 전달할 댓글 정보
                  let param = {
                    content : comment,
                    userId : dToken.userId,
                    feedId : selectedFeed.ID
                  }

                  // 댓글 등록 요청
                  fetch(`${serverUrl}/feed/comment`, {
                    method : "POST",
                    headers : {"Content-type" : "application/json"},
                    body : JSON.stringify(param)
                  })
                    .then(res => res.json())
                    .then(data => {
                      alert(data.message);

                      if(data.success){

                        // 댓글 입력창 초기화
                        setComment("");

                        // 댓글 목록 다시 조회
                        getCommentList(selectedFeed.ID);
                      }
                    })
                }}
              >
                댓글 추가
              </Button>

            </Box>
          </Stack>
        </DialogContent>


        {/* 상세 모달 닫기 버튼 */}
        <DialogActions>
          <Button onClick={handleClose}>닫기</Button>
        </DialogActions>

      </Dialog>
    </Container>
  );
}

export default Feed;
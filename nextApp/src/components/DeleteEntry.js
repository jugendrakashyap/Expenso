import axios from 'axios'

export default function DeleteEntry({ setPopup, id, setId, setToastMsg }) {
    const deleteEntry = async () => {
        console.log(id)
        await axios.post("https://expenso-zvdm.onrender.com/delete", { id })
            .then(res => {
                setPopup("Toast");
                setToastMsg(res.data.message);
            })
            .catch(err => {
                setPopup("Toast");
                setToastMsg(err.data.message);
            })
        setId("")
        setInterval(() => window.location.reload(), 2000);
    }
    return (
        <div className='w-full h-full fixed z-50 top-0 left-0 flex justify-center items-center bg-gray-300/50'>
            <div className='p-10 m-5 bg-white border-2 border-gray-400/50 rounded-lg shadow-xl flex flex-col gap-10'>
                <h1 className='text-lg m-3 text-red-500 font-semibold'>Are you sure you want to delete this entry?</h1>
                <div className='flex justify-between'>
                    <button
                        className="rounded-lg px-4 py-2 bg-blue-600 text-white cursor-pointer"
                        onClick={() => {
                            setPopup("");
                        }}
                    >
                        No
                    </button>
                    <button
                        className="rounded-lg px-4 py-2 bg-red-600 text-white cursor-pointer"
                        onClick={deleteEntry}
                    >
                        Yes
                    </button>
                </div>
            </div>
        </div>
    )
}

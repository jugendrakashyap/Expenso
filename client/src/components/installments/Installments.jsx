import { useState, useEffect } from 'react'

function Installments() {
    const [installment, setInstallments] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            await fetch("http://localhost:4000/installments")
                .then(async (res) => {
                    const response = await res.json();
                    setInstallments(response.data);
                    console.log(response.message);
                })
                .catch(err => console.log(err));
        }
        fetchData()
    }, [])
    return (
        <table>
            <thead>
                <tr>
                    <th>Sr. no</th>
                    <th>Due Date</th>
                    <th>EMI</th>
                    <th>Principle</th>
                    <th>Interest</th>
                    <th>Balance</th>
                    <th>Remark</th>
                </tr>
            </thead>
            <tbody>
                {
                    installment.map((value, index) => {
                        return (
                            <tr key={index}>
                                <td>{value.installmentNo}</td>
                                <td>{new Date(value.dueDate).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric'
                                })}
                                </td>
                                <td>{value.EMI}</td>
                                <td>{value.principle}</td>
                                <td>{value.interest}</td>
                                <td>{value.balance}</td>
                                <td>{value.remark}</td>
                            </tr>
                        )
                    })
                }
            </tbody>
        </table>
    )
}

export default Installments;